import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CartItem,
  CheckoutFormData,
  CheckoutValidationErrors,
  MarginMap,
  OrderRecord,
  PaymentMethod,
  Product,
} from '../types/store';
import {
  calculateCartTotals,
  formatINR,
  validateCheckoutForm,
} from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  margins: MarginMap;
  lastOrder: OrderRecord | null;
  onClose: () => void;
  onUpdateQty: (productId: number, variant: string, delta: number) => void;
  onRemoveItem: (productId: number, variant: string) => void;
  onPlaceOrder: (form: CheckoutFormData) => OrderRecord | null;
  onViewOrders: () => void;
  onClearReceipt: () => void;
}

const INITIAL_FORM: CheckoutFormData = {
  customerName: '',
  phone: '',
  address: '',
  pinCode: '',
  paymentMethod: 'COD',
  upiId: '',
};

export function CartDrawer({
  isOpen,
  items,
  products,
  margins,
  lastOrder,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onViewOrders,
  onClearReceipt,
}: CartDrawerProps) {
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totals = calculateCartTotals(items, products, margins);
  const productById = new Map(products.map((p) => [p.id, p]));

  const updateField = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof CheckoutValidationErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    const created = onPlaceOrder(form);
    if (created) {
      setForm(INITIAL_FORM);
      setErrors({});
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1c191d]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag and checkout"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#e6e2e8] px-5 py-4">
          <h2 className="font-display text-lg font-bold text-[#1c191d]">
            {lastOrder ? 'Order Confirmed' : `Your Bag (${totals.itemCount})`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag drawer"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#5d565f] transition-colors hover:bg-[#f2f0f3] hover:text-[#1c191d]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {lastOrder ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#eef6f1] p-4 text-[#194e34]">
                <div className="flex items-center gap-2 font-display text-base font-bold">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Order {lastOrder.id} Confirmed</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#255c40]">
                  Preparing shipment for {lastOrder.customerName} (PIN{' '}
                  {lastOrder.pinCode}) via {lastOrder.paymentMethod}.
                </p>
              </div>

              <div className="space-y-2.5 border-b border-[#efecf1] pb-4 text-sm">
                <div className="flex justify-between text-[#5d565f]">
                  <span>Wholesale subtotal</span>
                  <span className="tabular-nums font-medium text-[#1c191d]">
                    ₹{formatINR(lastOrder.baseSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#1f6241]">
                  <span className="font-medium">Your margin profit</span>
                  <span className="tabular-nums font-bold">
                    ₹{formatINR(lastOrder.totalProfit)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#efecf1] pt-2.5 font-display text-base font-bold text-[#1c191d]">
                  <span>Total to collect ({lastOrder.paymentMethod})</span>
                  <span className="tabular-nums">
                    ₹{formatINR(lastOrder.customerTotal)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[#5d565f]">
                  Ordered items
                </h3>
                {lastOrder.items.map((line) => (
                  <div
                    key={`${line.productId}-${line.variant}`}
                    className="flex items-baseline justify-between gap-3 text-sm"
                  >
                    <span className="text-[#1c191d]">
                      {line.title}{' '}
                      <span className="text-xs text-[#5d565f]">
                        ({line.variant}) × {line.qty}
                      </span>
                    </span>
                    <span className="tabular-nums shrink-0 font-medium text-[#1c191d]">
                      ₹{formatINR(line.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearReceipt();
                    onClose();
                  }}
                  className="min-h-[42px] cursor-pointer rounded-lg border border-[#d5cfd8] bg-white px-4 py-2 text-sm font-semibold text-[#1c191d] transition-colors hover:bg-[#f8f7f9]"
                >
                  Continue Shopping
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearReceipt();
                    onViewOrders();
                  }}
                  className="min-h-[42px] cursor-pointer rounded-lg bg-[#9f2089] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7d176b]"
                >
                  View Orders
                </button>
              </div>
            </div>
          ) : totals.lineItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f8eff6] text-[#9f2089]">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display mt-4 text-base font-semibold text-[#1c191d]">
                Your bag is empty
              </h3>
              <p className="mt-1.5 max-w-[260px] text-sm text-[#5d565f]">
                Set your reseller margin on any catalog item and add it to start
                a COD or UPI order.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 min-h-[40px] cursor-pointer rounded-lg bg-[#9f2089] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7d176b]"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-[#efecf1]">
                {totals.lineItems.map((line) => {
                  const product = productById.get(line.productId);
                  return (
                    <li
                      key={`${line.productId}-${line.variant}`}
                      className="flex gap-3.5 py-4 first:pt-0"
                    >
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f2f0f3]">
                        <ProductImage
                          src={product?.image ?? ''}
                          alt={product?.imageAlt ?? line.title}
                          title={line.title}
                        />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-[#1c191d]">
                              {line.title}
                            </h3>
                            <p className="text-xs text-[#5d565f]">
                              {line.variant} · Base ₹{formatINR(line.basePrice)}{' '}
                              + Margin ₹{formatINR(line.margin)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveItem(line.productId, line.variant)
                            }
                            aria-label={`Remove ${line.title} (${line.variant})`}
                            className="cursor-pointer rounded p-1 text-[#79717c] transition-colors hover:bg-[#f8eff6] hover:text-[#9f2089]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-[#dcd6df]">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(line.productId, line.variant, -1)
                              }
                              aria-label={`Decrease quantity of ${line.title}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#3c363e] hover:bg-[#f2f0f3]"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="tabular-nums w-8 text-center text-xs font-semibold text-[#1c191d]">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(line.productId, line.variant, 1)
                              }
                              aria-label={`Increase quantity of ${line.title}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#3c363e] hover:bg-[#f2f0f3]"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="tabular-nums block text-sm font-bold text-[#1c191d]">
                              ₹{formatINR(line.lineTotal)}
                            </span>
                            <span className="tabular-nums block text-[11px] font-medium text-[#1f6241]">
                              Profit ₹{formatINR(line.lineProfit)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="space-y-2 rounded-xl bg-[#f8f7f9] p-4 text-sm">
                <div className="flex justify-between text-[#5d565f]">
                  <span>Wholesale subtotal</span>
                  <span className="tabular-nums font-medium text-[#1c191d]">
                    ₹{formatINR(totals.baseSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#1f6241]">
                  <span className="font-medium">Your margin profit</span>
                  <span className="tabular-nums font-semibold">
                    +₹{formatINR(totals.totalProfit)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5d565f]">
                  <span>Delivery</span>
                  <span className="font-medium text-[#1c191d]">Free</span>
                </div>
                <div className="flex justify-between border-t border-[#e6e2e8] pt-2.5 font-display text-base font-bold text-[#1c191d]">
                  <span>Customer total</span>
                  <span className="tabular-nums">
                    ₹{formatINR(totals.customerTotal)}
                  </span>
                </div>
              </div>

              <form id="checkout-form" onSubmit={handleSubmit} noValidate className="space-y-4">
                <h3 className="font-display text-sm font-bold text-[#1c191d]">
                  Customer Delivery Details
                </h3>

                <div
                  role="radiogroup"
                  aria-label="Payment method"
                  className="grid grid-cols-2 gap-2 rounded-lg bg-[#f2f0f3] p-1"
                >
                  {(['COD', 'UPI'] as PaymentMethod[]).map((method) => {
                    const active = form.paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateField('paymentMethod', method)}
                        className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-md text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-white text-[#9f2089] shadow-sm'
                            : 'text-[#5d565f] hover:text-[#1c191d]'
                        }`}
                      >
                        {method === 'COD' ? 'Cash on Delivery' : 'UPI Payment'}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-medium text-[#3c363e]"
                  >
                    Customer full name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={form.customerName}
                    onChange={(e) => updateField('customerName', e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="mt-1 w-full rounded-lg border border-[#d5cfd8] px-3 py-2 text-sm text-[#1c191d] focus:border-[#9f2089] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p role="alert" className="mt-1 text-xs text-[#b3261e]">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-medium text-[#3c363e]"
                    >
                      Mobile number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="10-digit number"
                      className="tabular-nums mt-1 w-full rounded-lg border border-[#d5cfd8] px-3 py-2 text-sm text-[#1c191d] focus:border-[#9f2089] focus:outline-none"
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1 text-xs text-[#b3261e]">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-pin"
                      className="block text-xs font-medium text-[#3c363e]"
                    >
                      PIN code
                    </label>
                    <input
                      id="checkout-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={form.pinCode}
                      onChange={(e) => updateField('pinCode', e.target.value)}
                      placeholder="e.g. 560038"
                      className="tabular-nums mt-1 w-full rounded-lg border border-[#d5cfd8] px-3 py-2 text-sm text-[#1c191d] focus:border-[#9f2089] focus:outline-none"
                    />
                    {errors.pinCode && (
                      <p role="alert" className="mt-1 text-xs text-[#b3261e]">
                        {errors.pinCode}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-medium text-[#3c363e]"
                  >
                    Street address & city
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="House no., street, landmark, city"
                    className="mt-1 w-full resize-none rounded-lg border border-[#d5cfd8] px-3 py-2 text-sm text-[#1c191d] focus:border-[#9f2089] focus:outline-none"
                  />
                  {errors.address && (
                    <p role="alert" className="mt-1 text-xs text-[#b3261e]">
                      {errors.address}
                    </p>
                  )}
                </div>

                {form.paymentMethod === 'UPI' && (
                  <div>
                    <label
                      htmlFor="checkout-upi"
                      className="block text-xs font-medium text-[#3c363e]"
                    >
                      Customer UPI ID (optional)
                    </label>
                    <input
                      id="checkout-upi"
                      type="text"
                      value={form.upiId ?? ''}
                      onChange={(e) => updateField('upiId', e.target.value)}
                      placeholder="name@bank"
                      className="mt-1 w-full rounded-lg border border-[#d5cfd8] px-3 py-2 text-sm text-[#1c191d] focus:border-[#9f2089] focus:outline-none"
                    />
                    {errors.upiId && (
                      <p role="alert" className="mt-1 text-xs text-[#b3261e]">
                        {errors.upiId}
                      </p>
                    )}
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-[#6b646e]">
                  Demo checkout: orders are saved locally in your browser. Connect
                  a payment gateway and backend before accepting live payments.
                </p>
              </form>
            </div>
          )}
        </div>

        {!lastOrder && totals.lineItems.length > 0 && (
          <div className="border-t border-[#e6e2e8] bg-white px-5 py-4">
            <button
              type="submit"
              form="checkout-form"
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#9f2089] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7d176b] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Place Order ({form.paymentMethod}) · ₹{formatINR(totals.customerTotal)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
