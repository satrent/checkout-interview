"use client";

import { useMemo, useState } from "react";
import { calculateCheckout, formatCurrency } from "@/lib/pricing";
import type {
  CartItem,
  OrderReceipt,
  Product,
  ProductCategory,
} from "@/lib/types";

interface StorefrontClientProps {
  storeName: string;
  products: Product[];
  taxRate: number;
}

const CATEGORY_LABELS: Record<"all" | ProductCategory, string> = {
  all: "All Gear",
  apparel: "Apparel",
  electronics: "Electronics",
  accessories: "Accessories",
  "gift-card": "Gift Cards",
};

const CATEGORIES: Array<"all" | ProductCategory> = [
  "all",
  "apparel",
  "electronics",
  "accessories",
  "gift-card",
];

export function StorefrontClient({
  storeName,
  products,
  taxRate,
}: StorefrontClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | ProductCategory
  >("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === "all") return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const summary = useMemo(
    () => calculateCheckout(cart, { taxRate }),
    [cart, taxRate]
  );

  const quantityByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.productId, item.quantity);
    }
    return map;
  }, [cart]);

  function addToCart(productId: string) {
    setError(null);
    setReceipt(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  }

  function updateQuantity(productId: string, delta: number) {
    setError(null);
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(productId: string) {
    setError(null);
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }

  function clearCart() {
    setError(null);
    setCart([]);
  }

  async function handleCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (cart.length === 0) {
      setError("Add at least one item before checking out.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          items: cart,
        }),
      });

      const data = (await response.json()) as {
        order?: OrderReceipt;
        error?: string;
      };

      if (!response.ok || !data.order) {
        setError(data.error ?? "Checkout failed. Please try again.");
        return;
      }

      setReceipt(data.order);
      setCart([]);
      setEmail("");
    } catch {
      setError("Network error while submitting your order.");
    } finally {
      setSubmitting(false);
    }
  }

  const shippingProgress = Math.min(
    100,
    (summary.subtotal / summary.freeShippingThreshold) * 100
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
              NS
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">
                {storeName}
              </h1>
              <p className="text-xs text-slate-500">
                Free standard shipping on orders over{" "}
                {formatCurrency(summary.freeShippingThreshold)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3.5 py-1.5 text-sm font-medium text-slate-700">
            <span>Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 text-xs font-semibold text-white">
              {summary.itemCount}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Product Catalog */}
          <section className="lg:col-span-7 xl:col-span-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900">Catalog</h2>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? "bg-slate-900 text-white"
                          : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {CATEGORY_LABELS[category]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleProducts.map((product) => {
                const qty = quantityByProduct.get(product.id) ?? 0;

                return (
                  <article
                    key={product.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${product.accentColor}`}
                        >
                          {CATEGORY_LABELS[product.category]}
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {product.sku}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-semibold text-slate-900">
                          {product.name}
                        </h3>
                        <span className="shrink-0 text-base font-semibold text-slate-900">
                          {formatCurrency(product.price)}
                        </span>
                      </div>

                      {product.badge && (
                        <span className="mt-1 inline-block text-xs font-medium text-emerald-700">
                          {product.badge}
                        </span>
                      )}

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addToCart(product.id)}
                          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-[0.99]"
                        >
                          Add to Cart
                        </button>
                      ) : (
                        <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="flex h-7 w-8 items-center justify-center rounded-md bg-white text-sm font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200 hover:bg-slate-100"
                          >
                            −
                          </button>
                          <span className="text-sm font-medium text-slate-900">
                            {qty} in cart
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="flex h-7 w-8 items-center justify-center rounded-md bg-white text-sm font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200 hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Sticky Cart & Checkout Panel */}
          <aside className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-24 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Your Cart
                </h2>
                {summary.items.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {receipt ? (
                <div className="mt-5 space-y-4">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-sm font-semibold text-emerald-900">
                      Order confirmed!
                    </p>
                    <p className="mt-1 text-xs text-emerald-800">
                      Confirmation{" "}
                      <span className="font-mono font-semibold">
                        {receipt.orderId}
                      </span>{" "}
                      sent to {receipt.customerEmail}.
                    </p>
                  </div>

                  <div className="space-y-2 text-sm">
                    {receipt.summary.items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex justify-between text-slate-700"
                      >
                        <span>
                          {item.quantity} × {item.name}
                        </span>
                        <span>{formatCurrency(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 border-t border-slate-200 pt-3 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>{formatCurrency(receipt.summary.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Shipping</span>
                      <span>
                        {receipt.summary.shipping === 0
                          ? "Free"
                          : formatCurrency(receipt.summary.shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>
                        Tax ({(receipt.summary.taxRate * 100).toFixed(2)}%)
                      </span>
                      <span>{formatCurrency(receipt.summary.tax)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
                      <span>Total Paid</span>
                      <span>{formatCurrency(receipt.summary.total)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Start New Order
                  </button>
                </div>
              ) : summary.items.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    Your cart is empty
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Add gear from the catalog to begin checkout.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-5">
                  {/* Free Shipping Progress */}
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs font-medium text-slate-700">
                      {summary.amountUntilFreeShipping === 0 ? (
                        <span className="text-emerald-700">
                          You unlocked free standard shipping!
                        </span>
                      ) : (
                        <>
                          Add{" "}
                          <span className="font-semibold text-slate-900">
                            {formatCurrency(summary.amountUntilFreeShipping)}
                          </span>{" "}
                          more for free shipping
                        </>
                      )}
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${shippingProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Line Items */}
                  <ul className="divide-y divide-slate-100">
                    {summary.items.map((item) => (
                      <li
                        key={item.productId}
                        className="flex items-start justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatCurrency(item.unitPrice)} each
                          </p>
                          <div className="mt-1.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, -1)}
                              className="h-6 w-6 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              −
                            </button>
                            <span className="text-xs font-medium text-slate-800">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, 1)}
                              className="h-6 w-6 rounded border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId)}
                              className="ml-2 text-xs text-slate-400 hover:text-rose-600"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <span className="shrink-0 text-sm font-semibold text-slate-900">
                          {formatCurrency(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Totals */}
                  <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>{formatCurrency(summary.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Shipping</span>
                      <span>
                        {summary.shipping === 0
                          ? "Free"
                          : formatCurrency(summary.shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>
                        Estimated Tax ({(summary.taxRate * 100).toFixed(2)}%)
                      </span>
                      <span>{formatCurrency(summary.tax)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
                      <span>Total</span>
                      <span>{formatCurrency(summary.total)}</span>
                    </div>
                  </div>

                  {/* Checkout Form */}
                  <form onSubmit={handleCheckout} className="space-y-3 pt-1">
                    <div>
                      <label
                        htmlFor="customer-email"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Receipt Email
                      </label>
                      <input
                        id="customer-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                      />
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                      >
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting
                        ? "Placing Order..."
                        : `Place Order · ${formatCurrency(summary.total)}`}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
