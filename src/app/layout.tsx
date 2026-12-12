import type { Metadata } from "next";
import "./globals.css";

const storeName =
  process.env.NEXT_PUBLIC_STORE_NAME?.trim() || "Northstar Outfitters";

export const metadata: Metadata = {
  title: `${storeName} — Checkout`,
  description: "Outdoor & everyday essentials storefront and checkout app.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
