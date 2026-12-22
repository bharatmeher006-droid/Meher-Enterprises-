export type ProductCategory = 'Fashion' | 'Accessories' | 'Home' | 'Footwear';

export type CategoryFilter = 'All' | ProductCategory;

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'margin-desc';

export type PaymentMethod = 'COD' | 'UPI';

export type StoreView = 'catalog' | 'orders' | 'guide';

export interface Product {
  id: number;
  title: string;
  category: ProductCategory;
  basePrice: number;
  suggestedMargin: number;
  image: string;
  imageAlt: string;
  availability: string;
  dispatchNote: string;
  variants: string[];
  variantLabel: string;
  description: string;
  specs: string[];
}

export type MarginMap = Record<number, number>;

export interface CartItem {
  productId: number;
  variant: string;
  qty: number;
}

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  address: string;
  pinCode: string;
  paymentMethod: PaymentMethod;
  upiId?: string;
}

export interface CheckoutValidationErrors {
  customerName?: string;
  phone?: string;
  address?: string;
  pinCode?: string;
  upiId?: string;
}

export interface OrderLineItem {
  productId: number;
  title: string;
  variant: string;
  qty: number;
  basePrice: number;
  margin: number;
  unitSellPrice: number;
  lineTotal: number;
  lineProfit: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  pinCode: string;
  paymentMethod: PaymentMethod;
  status: 'Confirmed' | 'Preparing Shipment';
  items: OrderLineItem[];
  baseSubtotal: number;
  totalProfit: number;
  customerTotal: number;
}
