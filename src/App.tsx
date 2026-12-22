import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from './data/products';
import type {
  CartItem,
  CategoryFilter,
  CheckoutFormData,
  MarginMap,
  OrderRecord,
  Product,
  SortOption,
  StoreView,
} from './types/store';
import {
  buildWhatsAppPitch,
  calculateCartTotals,
  filterAndSortProducts,
  formatINR,
  generateOrderId,
  sanitizeMargin,
} from './utils/storeLogic';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { OrdersView } from './components/OrdersView';
import { MarginGuideView } from './components/MarginGuideView';
import { Toast } from './components/Toast';

const STORAGE_KEYS = {
  margins: 'meher_reseller_margins_v1',
  cart: 'meher_reseller_cart_v1',
  orders: 'meher_reseller_orders_v1',
};

function buildDefaultMargins(): MarginMap {
  const defaults: MarginMap = {};
  for (const product of PRODUCTS) {
    defaults[product.id] = product.suggestedMargin;
  }
  return defaults;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<StoreView>('catalog');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [margins, setMargins] = useState<MarginMap>(() => ({
    ...buildDefaultMargins(),
    ...readStorage<MarginMap>(STORAGE_KEYS.margins, {}),
  }));
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, [])
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const catalogSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.margins, JSON.stringify(margins));
    } catch {
      // Ignore storage quota errors
    }
  }, [margins]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(PRODUCTS, {
        category: activeCategory,
        query: searchQuery,
        sortBy,
        margins,
      }),
    [activeCategory, searchQuery, sortBy, margins]
  );

  const cartTotals = useMemo(
    () => calculateCartTotals(cart, PRODUCTS, margins),
    [cart, margins]
  );

  const handleMarginChange = (productId: number, value: string | number) => {
    const clean = sanitizeMargin(value);
    setMargins((prev) => ({ ...prev, [productId]: clean }));
  };

  const handleSharePitch = async (product: Product, variant?: string) => {
    const margin = sanitizeMargin(margins[product.id] ?? 0);
    const sellPrice = product.basePrice + margin;
    const text = buildWhatsAppPitch(product, margin, variant);

    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; still confirm pitch generated
    }

    setCopiedId(product.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === product.id ? null : prev));
    }, 1800);
    showToast(`WhatsApp pitch copied — ${product.title} at ₹${formatINR(sellPrice)}`);
  };

  const handleAddToCart = (product: Product, variant?: string) => {
    const chosenVariant = variant || product.variants[0] || 'Standard';
    setLastOrder(null);
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variant === chosenVariant
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { productId: product.id, variant: chosenVariant, qty: 1 }];
    });
    showToast(`Added ${product.title} (${chosenVariant}) to bag`);
  };

  const handleUpdateQty = (
    productId: number,
    variant: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variant === variant
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (productId: number, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      )
    );
  };

  const handlePlaceOrder = (form: CheckoutFormData): OrderRecord | null => {
    if (cartTotals.lineItems.length === 0) return null;

    const newOrder: OrderRecord = {
      id: generateOrderId(orders.length),
      createdAt: new Date().toISOString(),
      customerName: form.customerName.trim(),
      phone: form.phone.replace(/\D/g, ''),
      address: form.address.trim(),
      pinCode: form.pinCode.replace(/\D/g, ''),
      paymentMethod: form.paymentMethod,
      status: 'Confirmed',
      items: cartTotals.lineItems,
      baseSubtotal: cartTotals.baseSubtotal,
      totalProfit: cartTotals.totalProfit,
      customerTotal: cartTotals.customerTotal,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setLastOrder(newOrder);
    showToast(
      `Order ${newOrder.id} confirmed — Profit ₹${formatINR(newOrder.totalProfit)}`
    );
    return newOrder;
  };

  const handleResetFilters = () => {
    setActiveCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  const handleOpenCart = () => {
    setIsCartOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7f9] text-[#1c191d]">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartTotals.itemCount}
        orderCount={orders.length}
        onOpenCart={handleOpenCart}
      />

      {/* Mobile navigation strip (non-sticky so sticky aggregate stays ≤ 15% of 844px) */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center gap-6 border-b border-[#e6e2e8] bg-white px-4 py-2.5 md:hidden"
      >
        {(
          [
            { id: 'catalog', label: 'Catalog' },
            {
              id: 'orders',
              label: orders.length > 0 ? `Orders (${orders.length})` : 'Orders',
            },
            { id: 'guide', label: 'Margin Guide' },
          ] as { id: StoreView; label: string }[]
        ).map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`shrink-0 cursor-pointer whitespace-nowrap text-xs font-semibold transition-colors ${
                isActive ? 'text-[#9f2089]' : 'text-[#5d565f]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <main className="flex-1 pb-24">
        {activeView === 'catalog' && (
          <>
            <section className="border-b border-[#e6e2e8] bg-white">
              <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-6">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#5d565f]">
                    ShopSathi Partner Catalog · Wholesale direct · Free delivery
                  </p>
                  <h1 className="font-display text-balance mt-1 text-[clamp(1.4rem,2.6vw,2rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#1c191d]">
                    Price your catalog, share WhatsApp pitches, and earn on every order.
                  </h1>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveView('guide')}
                    className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg border border-[#d5cfd8] bg-white px-4 py-2 text-xs font-semibold text-[#1c191d] transition-colors hover:border-[#9f2089]/40 hover:bg-[#faf9fb] sm:text-sm"
                  >
                    Earnings Calculator
                  </button>
                </div>
              </div>
            </section>

            <section
              ref={catalogSectionRef}
              className="mx-auto max-w-[1200px] px-4 py-5 sm:px-6 sm:py-6"
            >
              {/* Single-row toolbar on desktop: Search · Categories · Sort */}
              <div className="flex flex-col gap-3 border-b border-[#e6e2e8] pb-4 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-1 lg:gap-4">
                  <div className="relative w-full sm:max-w-xs lg:w-72 lg:shrink-0">
                    <label htmlFor="catalog-search" className="sr-only">
                      Search products
                    </label>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#79717c]"
                      aria-hidden="true"
                    />
                    <input
                      id="catalog-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search kurtis, watches, home..."
                      className="min-h-[40px] w-full rounded-lg border border-[#d5cfd8] bg-white py-1.5 pr-8 pl-9 text-sm text-[#1c191d] placeholder:text-[#79717c] focus:border-[#9f2089] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search query"
                        className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 text-[#79717c] hover:text-[#1c191d]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div
                    role="group"
                    aria-label="Product categories"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {CATEGORIES.map((category) => {
                      const active = activeCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setActiveCategory(category)}
                          aria-pressed={active}
                          className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 sm:px-3 ${
                            active
                              ? 'bg-[#9f2089] text-white'
                              : 'border border-[#dcd6df] bg-white text-[#3c363e] hover:border-[#9f2089]/40 hover:text-[#1c191d]'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 lg:shrink-0 lg:justify-end">
                  <span className="tabular-nums text-xs text-[#5d565f]">
                    {filteredProducts.length} product
                    {filteredProducts.length === 1 ? '' : 's'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal
                      className="h-3.5 w-3.5 shrink-0 text-[#5d565f]"
                      aria-hidden="true"
                    />
                    <label htmlFor="catalog-sort" className="sr-only">
                      Sort products
                    </label>
                    <select
                      id="catalog-sort"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="min-h-[38px] cursor-pointer rounded-lg border border-[#d5cfd8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1c191d] focus:border-[#9f2089] focus:outline-none sm:text-sm"
                    >
                      <option value="featured">Sort: Featured</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="margin-desc">Highest Margin</option>
                    </select>
                  </div>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-[#e6e2e8] bg-white px-6 py-16 text-center">
                  <h2 className="font-display text-lg font-semibold text-[#1c191d]">
                    No matching products found
                  </h2>
                  <p className="mt-1.5 max-w-sm text-sm text-[#5d565f]">
                    Try a different keyword or switch back to all categories to
                    browse the full catalog.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-5 min-h-[40px] cursor-pointer rounded-lg bg-[#9f2089] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7d176b]"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div
                  data-testid="product-grid"
                  className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
                >
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      margin={sanitizeMargin(margins[product.id] ?? 0)}
                      isCopied={copiedId === product.id}
                      onMarginChange={handleMarginChange}
                      onShare={(p) => handleSharePitch(p)}
                      onAddToCart={(p) => handleAddToCart(p)}
                      onInspect={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeView === 'orders' && (
          <OrdersView
            orders={orders}
            onBrowseCatalog={() => setActiveView('catalog')}
            onClearHistory={() => {
              setOrders([]);
              showToast('Order history cleared');
            }}
          />
        )}

        {activeView === 'guide' && (
          <MarginGuideView onBrowseCatalog={() => setActiveView('catalog')} />
        )}
      </main>

      <footer className="border-t border-[#e6e2e8] bg-white pb-20">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-[#5d565f] sm:flex-row sm:items-center sm:px-6">
          <span>© 2026 Meher Enterprises. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('catalog')}
              className="cursor-pointer hover:text-[#1c191d]"
            >
              Catalog
            </button>
            <button
              type="button"
              onClick={() => setActiveView('orders')}
              className="cursor-pointer hover:text-[#1c191d]"
            >
              Orders
            </button>
            <button
              type="button"
              onClick={() => setActiveView('guide')}
              className="cursor-pointer hover:text-[#1c191d]"
            >
              Margin Guide
            </button>
          </div>
        </div>
      </footer>

      {/* Slim opaque sticky bottom checkout & profit summary bar */}
      <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-[#e6e2e8] bg-white shadow-[0_-6px_20px_-10px_rgba(28,25,29,0.12)]">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="min-w-0">
            <div className="tabular-nums truncate text-sm font-bold text-[#1c191d]">
              Total: ₹{formatINR(cartTotals.customerTotal)}
            </div>
            <div className="tabular-nums truncate text-xs font-medium text-[#1f6241]">
              Your margin profit: ₹{formatINR(cartTotals.totalProfit)}
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCart}
            className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#9f2089] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7d176b] focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-5 sm:text-sm"
          >
            Place Order (COD / UPI)
          </button>
        </div>
      </div>

      <ProductDetailModal
        product={selectedProduct}
        margin={selectedProduct ? sanitizeMargin(margins[selectedProduct.id] ?? 0) : 0}
        onClose={() => setSelectedProduct(null)}
        onMarginChange={handleMarginChange}
        onAddToCart={handleAddToCart}
        onShare={handleSharePitch}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        products={PRODUCTS}
        margins={margins}
        lastOrder={lastOrder}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => {
          setIsCartOpen(false);
          setActiveView('orders');
        }}
        onClearReceipt={() => setLastOrder(null)}
      />

      <Toast
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />
    </div>
  );
}
