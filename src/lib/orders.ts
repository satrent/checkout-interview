import type { OrderReceipt } from "./types";

/**
 * Simple in-memory order store for local development.
 * Note: Data is not persisted across restarts or serverless invocations.
 */
const orders = new Map<string, OrderReceipt>();

export function saveOrder(receipt: OrderReceipt): OrderReceipt {
  orders.set(receipt.orderId, receipt);
  return receipt;
}

export function getOrder(orderId: string): OrderReceipt | undefined {
  return orders.get(orderId);
}

export function listOrders(): OrderReceipt[] {
  return Array.from(orders.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}
