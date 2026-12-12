import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { listOrders, saveOrder } from "@/lib/orders";
import { calculateCheckout, getConfiguredTaxRate } from "@/lib/pricing";
import type { CartItem, OrderReceipt } from "@/lib/types";

interface CheckoutRequestBody {
  email?: unknown;
  items?: unknown;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  return NextResponse.json({ orders: listOrders() });
}

export async function POST(request: Request) {
  let body: CheckoutRequestBody;

  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "Your cart is empty." },
      { status: 400 }
    );
  }

  const cartItems: CartItem[] = [];
  for (const rawItem of body.items) {
    if (
      !rawItem ||
      typeof rawItem !== "object" ||
      typeof (rawItem as CartItem).productId !== "string" ||
      typeof (rawItem as CartItem).quantity !== "number" ||
      !Number.isInteger((rawItem as CartItem).quantity) ||
      (rawItem as CartItem).quantity <= 0
    ) {
      return NextResponse.json(
        { error: "Cart contains an invalid item or quantity." },
        { status: 400 }
      );
    }
    cartItems.push({
      productId: (rawItem as CartItem).productId,
      quantity: (rawItem as CartItem).quantity,
    });
  }

  try {
    const summary = calculateCheckout(cartItems, {
      taxRate: getConfiguredTaxRate(),
    });

    if (summary.items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const order: OrderReceipt = {
      orderId: `ORD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
      createdAt: new Date().toISOString(),
      customerEmail: email,
      summary,
    };

    saveOrder(order);

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to process checkout.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
