import { describe, expect, it } from "vitest";
import {
  calculateCheckout,
  FLAT_SHIPPING_RATE,
  FREE_SHIPPING_THRESHOLD,
} from "../pricing";

describe("calculateCheckout", () => {
  it("returns zeroed totals for an empty cart", () => {
    const summary = calculateCheckout([]);

    expect(summary.items).toHaveLength(0);
    expect(summary.itemCount).toBe(0);
    expect(summary.subtotal).toBe(0);
    expect(summary.shipping).toBe(0);
    expect(summary.tax).toBe(0);
    expect(summary.total).toBe(0);
    expect(summary.amountUntilFreeShipping).toBe(FREE_SHIPPING_THRESHOLD);
  });

  it("charges flat shipping when subtotal is below the free-shipping threshold", () => {
    const summary = calculateCheckout([
      { productId: "carabiner-set", quantity: 1 },
    ]);

    expect(summary.itemCount).toBe(1);
    expect(summary.subtotal).toBeCloseTo(14.99, 2);
    expect(summary.shipping).toBe(FLAT_SHIPPING_RATE);
    expect(summary.tax).toBeCloseTo(14.99 * 0.0825, 4);
    expect(summary.total).toBeCloseTo(14.99 + 7.99 + 14.99 * 0.0825, 4);
  });

  it("waives shipping when subtotal is above the free-shipping threshold", () => {
    const summary = calculateCheckout([
      { productId: "rain-shell", quantity: 1 },
    ]);

    expect(summary.subtotal).toBeCloseTo(74.5, 2);
    expect(summary.shipping).toBe(0);
    expect(summary.amountUntilFreeShipping).toBe(0);
  });

  it("throws when given an unknown product ID", () => {
    expect(() =>
      calculateCheckout([{ productId: "non-existent", quantity: 1 }])
    ).toThrow("Unknown product");
  });
});
