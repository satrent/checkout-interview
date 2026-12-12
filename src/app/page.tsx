import { CATALOG } from "@/lib/catalog";
import { getConfiguredTaxRate } from "@/lib/pricing";
import { StorefrontClient } from "@/components/StorefrontClient";

export default function HomePage() {
  const storeName =
    process.env.NEXT_PUBLIC_STORE_NAME?.trim() || "Northstar Outfitters";
  const taxRate = getConfiguredTaxRate();

  return (
    <StorefrontClient
      storeName={storeName}
      products={CATALOG}
      taxRate={taxRate}
    />
  );
}
