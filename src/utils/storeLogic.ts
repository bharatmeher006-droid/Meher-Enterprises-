import type {
  CartItem,
  CategoryFilter,
  CheckoutFormData,
  CheckoutValidationErrors,
  MarginMap,
  OrderLineItem,
  OrderRecord,
  Product,
  SortOption,
} from '../types/store';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(safe);
}

export function sanitizeMargin(value: unknown): number {
  const parsed = typeof value === 'string' ? Number(value.trim()) : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return Math.min(Math.round(parsed), 50000);
}

export function calculateUnitPrice(basePrice: number, margin: number): number {
  return Math.max(0, basePrice) + sanitizeMargin(margin);
}

export interface CartTotals {
  itemCount: number;
  baseSubtotal: number;
  totalProfit: number;
  customerTotal: number;
  lineItems: OrderLineItem[];
}

export function calculateCartTotals(
  items: CartItem[],
  products: Product[],
  margins: MarginMap
): CartTotals {
  const productById = new Map(products.map((p) => [p.id, p]));
  let itemCount = 0;
  let baseSubtotal = 0;
  let totalProfit = 0;
  let customerTotal = 0;
  const lineItems: OrderLineItem[] = [];

  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product || item.qty <= 0) continue;

    const margin = sanitizeMargin(margins[product.id] ?? 0);
    const unitSellPrice = calculateUnitPrice(product.basePrice, margin);
    const lineBase = product.basePrice * item.qty;
    const lineProfit = margin * item.qty;
    const lineTotal = unitSellPrice * item.qty;

    itemCount += item.qty;
    baseSubtotal += lineBase;
    totalProfit += lineProfit;
    customerTotal += lineTotal;

    lineItems.push({
      productId: product.id,
      title: product.title,
      variant: item.variant || product.variants[0] || 'Standard',
      qty: item.qty,
      basePrice: product.basePrice,
      margin,
      unitSellPrice,
      lineTotal,
      lineProfit,
    });
  }

  return {
    itemCount,
    baseSubtotal,
    totalProfit,
    customerTotal,
    lineItems,
  };
}

export interface FilterCriteria {
  category: CategoryFilter;
  query: string;
  sortBy: SortOption;
  margins: MarginMap;
}

export function filterAndSortProducts(
  products: Product[],
  { category, query, sortBy, margins }: FilterCriteria
): Product[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = products.filter((p) => {
    const matchesCategory = category === 'All' || p.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      p.title.toLowerCase().includes(normalizedQuery) ||
      p.category.toLowerCase().includes(normalizedQuery) ||
      p.description.toLowerCase().includes(normalizedQuery)
    );
  });

  const sorted = [...filtered];
  if (sortBy === 'price-asc') {
    sorted.sort(
      (a, b) =>
        calculateUnitPrice(a.basePrice, margins[a.id] ?? 0) -
        calculateUnitPrice(b.basePrice, margins[b.id] ?? 0)
    );
  } else if (sortBy === 'price-desc') {
    sorted.sort(
      (a, b) =>
        calculateUnitPrice(b.basePrice, margins[b.id] ?? 0) -
        calculateUnitPrice(a.basePrice, margins[a.id] ?? 0)
    );
  } else if (sortBy === 'margin-desc') {
    sorted.sort(
      (a, b) => sanitizeMargin(margins[b.id] ?? 0) - sanitizeMargin(margins[a.id] ?? 0)
    );
  }

  return sorted;
}

export function buildWhatsAppPitch(
  product: Product,
  margin: number,
  variant?: string
): string {
  const finalPrice = calculateUnitPrice(product.basePrice, margin);
  const chosenVariant = variant ? ` (${product.variantLabel}: ${variant})` : '';
  return [
    `${product.title}${chosenVariant}`,
    `Price: ₹${formatINR(finalPrice)} · Free Delivery`,
    `Cash on Delivery (COD) and UPI accepted.`,
    `Reply to confirm your order and delivery PIN code.`,
  ].join('\n');
}

export function validateCheckoutForm(form: CheckoutFormData): {
  isValid: boolean;
  errors: CheckoutValidationErrors;
} {
  const errors: CheckoutValidationErrors = {};
  const trimmedName = form.customerName.trim();
  const cleanPhone = form.phone.replace(/\D/g, '');
  const trimmedAddress = form.address.trim();
  const cleanPin = form.pinCode.replace(/\D/g, '');

  if (trimmedName.length < 2) {
    errors.customerName = 'Enter the customer full name.';
  }

  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (trimmedAddress.length < 10) {
    errors.address = 'Enter a complete street address and city.';
  }

  if (!/^\d{6}$/.test(cleanPin)) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }

  if (form.paymentMethod === 'UPI') {
    const upi = (form.upiId ?? '').trim();
    if (upi && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
      errors.upiId = 'Enter a valid UPI ID (e.g. name@bank) or leave blank to collect later.';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateOrderId(existingCount: number): string {
  const seq = 1001 + Math.max(0, existingCount);
  return `ME-${seq}`;
}

export function summarizeOrders(orders: OrderRecord[]): {
  orderCount: number;
  totalRevenue: number;
  totalProfit: number;
  totalUnits: number;
} {
  let totalRevenue = 0;
  let totalProfit = 0;
  let totalUnits = 0;

  for (const order of orders) {
    totalRevenue += order.customerTotal;
    totalProfit += order.totalProfit;
    for (const item of order.items) {
      totalUnits += item.qty;
    }
  }

  return {
    orderCount: orders.length,
    totalRevenue,
    totalProfit,
    totalUnits,
  };
}

export function calculateEarningsProjection(
  avgMarginPerOrder: number,
  ordersPerWeek: number
): {
  weekly: number;
  monthly: number;
  yearly: number;
} {
  const safeMargin = Math.max(0, Number.isFinite(avgMarginPerOrder) ? avgMarginPerOrder : 0);
  const safeOrders = Math.max(0, Number.isFinite(ordersPerWeek) ? ordersPerWeek : 0);
  const weekly = Math.round(safeMargin * safeOrders);
  return {
    weekly,
    monthly: weekly * 4,
    yearly: weekly * 52,
  };
}
