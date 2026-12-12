import type { Product } from "./types";

export const CATALOG: Product[] = [
  {
    id: "trail-tee",
    sku: "APP-101",
    name: "Merino Trail Tee",
    description:
      "Lightweight, breathable merino wool crew built for multi-day hikes and city commutes.",
    category: "apparel",
    price: 29.99,
    badge: "Best Seller",
    inStock: true,
    accentColor: "bg-emerald-100 text-emerald-800",
  },
  {
    id: "rain-shell",
    sku: "APP-204",
    name: "Packable Rain Shell",
    description:
      "3-layer waterproof breathable jacket that packs into its own chest pocket.",
    category: "apparel",
    price: 74.5,
    badge: "Staff Pick",
    inStock: true,
    accentColor: "bg-sky-100 text-sky-800",
  },
  {
    id: "wool-beanie",
    sku: "APP-309",
    name: "Ribbed Wool Beanie",
    description: "Warm mid-weight knit beanie with a low-profile cuff.",
    category: "apparel",
    price: 19.99,
    inStock: true,
    accentColor: "bg-amber-100 text-amber-800",
  },
  {
    id: "headlamp",
    sku: "ELC-112",
    name: "Rechargeable Headlamp",
    description:
      "450-lumen USB-C rechargeable headlamp with red night-vision mode.",
    category: "electronics",
    price: 44.95,
    inStock: true,
    accentColor: "bg-indigo-100 text-indigo-800",
  },
  {
    id: "power-bank",
    sku: "ELC-218",
    name: "Rugged Power Bank 10k",
    description:
      "Weather-sealed 10,000mAh portable battery with dual USB-C fast charging.",
    category: "electronics",
    price: 59.99,
    badge: "New",
    inStock: true,
    accentColor: "bg-violet-100 text-violet-800",
  },
  {
    id: "water-bottle",
    sku: "ACC-401",
    name: "Insulated Bottle 32oz",
    description:
      "Double-wall vacuum insulated stainless bottle. Keeps water cold 24 hours.",
    category: "accessories",
    price: 24.95,
    inStock: true,
    accentColor: "bg-teal-100 text-teal-800",
  },
  {
    id: "carabiner-set",
    sku: "ACC-415",
    name: "Titanium Carabiner Pack",
    description:
      "Set of 3 ultralight wiregate accessory carabiners for keys and gear loops.",
    category: "accessories",
    price: 14.99,
    inStock: true,
    accentColor: "bg-stone-200 text-stone-800",
  },
  {
    id: "gift-card-25",
    sku: "GFT-025",
    name: "Digital Gift Card ($25)",
    description:
      "Delivered instantly by email. Never expires and valid on all gear.",
    category: "gift-card",
    price: 25.0,
    badge: "Instant Delivery",
    inStock: true,
    accentColor: "bg-rose-100 text-rose-800",
  },
];

export function getProductById(productId: string): Product | undefined {
  return CATALOG.find((product) => product.id === productId);
}
