import { getProductById } from "./catalog";
import type { CartItem, CheckoutSummary, LineItemSummary } from "./types";

export const DEFAULT_TAX_RATE = 0.0825;
export const FREE_SHIPPING_THRESHOLD = 50;
export const FLAT_SHIPPING_RATE = 7.99;

export interface PricingOptions {
  taxRate?: number;
}

export function getConfiguredTaxRate(): number {
  const raw = process.env.TAX_RATE;
  if (!raw) return DEFAULT_TAX_RATE;
  const parsed = Number(raw);
  if (Number.isNaN(parsed) || parsed < 0 || parsed > 1) {
    return DEFAULT_TAX_RATE;
  }
  return parsed;
}

export function calculateCheckout(
  cartItems: CartItem[],
  options: PricingOptions = {}
): CheckoutSummary {
  const taxRate = options.taxRate ?? DEFAULT_TAX_RATE;

  const items: LineItemSummary[] = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const cartItem of cartItems) {
    if (cartItem.quantity <= 0) continue;

    const product = getProductById(cartItem.productId);
    if (!product) {
      throw new Error(`Unknown product: ${cartItem.productId}`);
    }

    const lineTotal = product.price * cartItem.quantity;
    subtotal += lineTotal;
    itemCount += cartItem.quantity;

    items.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      category: product.category,
      unitPrice: product.price,
      quantity: cartItem.quantity,
      lineTotal,
    });
  }

  const shipping =
    items.length === 0
      ? 0
      : subtotal > FREE_SHIPPING_THRESHOLD
        ? 0
        : FLAT_SHIPPING_RATE;

  const tax = subtotal * taxRate;
  const total = subtotal + shipping + tax;
  const amountUntilFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );

  return {
    items,
    itemCount,
    subtotal,
    shipping,
    taxRate,
    tax,
    total,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountUntilFreeShipping,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}
