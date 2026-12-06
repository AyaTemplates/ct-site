import ProductGrid from "../components/products/ProductGrid";
import { getLocalization } from "../utils/getLocalization";
import { getProductsListingSettings } from "../utils/getProductsListing";
import type { Metadata } from "next";
import { ReduxProvider } from "../providers";

// Fetch localization data
const localeData = getLocalization();

// Set page metadata
export const metadata: Metadata = {
  title: `${localeData.siteName} - ${localeData.labels.products}`,
  description: localeData.siteTagline,
};

export default function ProductsPage() {
  const productsListingSettings = getProductsListingSettings();

  return (
    <section className="py-8">
      <div className="max-w-[1180px] mx-auto px-4 md:px-6">
        <h1 className="text-[34px] text-[var(--zen-heading)] mb-8 px-2">
          {localeData.labels.products}
        </h1>
        <div className="mt-2">
          <ReduxProvider>
            <ProductGrid pageSize={productsListingSettings.pageSize} />
          </ReduxProvider>
        </div>
      </div>
    </section>
  );
}
