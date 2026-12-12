export type ProductCategory =
  | "apparel"
  | "electronics"
  | "accessories"
  | "gift-card";

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  /** Unit price in USD */
  price: number;
  badge?: string;
  inStock: boolean;
  accentColor: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface LineItemSummary {
  productId: string;
  sku: string;
  name: string;
  category: ProductCategory;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CheckoutSummary {
  items: LineItemSummary[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  taxRate: number;
  tax: number;
  total: number;
  freeShippingThreshold: number;
  amountUntilFreeShipping: number;
}

export interface OrderReceipt {
  orderId: string;
  createdAt: string;
  customerEmail: string;
  summary: CheckoutSummary;
}
