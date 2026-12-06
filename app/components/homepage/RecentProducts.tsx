import Link from "next/link";
import ProductCardWithProvider from "../products/ProductCardWithProvider";
import { getLocalization } from "../../utils/getLocalization";
import getProducts from "../../utils/getProducts";
import { Product } from "../../../types/Product";

interface RecentProductsProps {
  count?: number;
}

// Homepage "Shop" section, laid out like the original ZenTemplates shop page (2 columns)
export default async function RecentProducts({ count = 12 }: RecentProductsProps) {
  const { labels } = getLocalization();

  const allProducts = await getProducts();
  const products = allProducts.slice(0, count);

  if (products.length === 0) {
    return <p className="text-center text-[#777] py-12">{labels.noProductsFound}</p>;
  }

  return (
    <section className="py-8">
      <div className="max-w-[1180px] mx-auto px-4 md:px-6">
        <h1 className="text-[34px] text-[var(--zen-heading)] mb-2 px-2">{labels.recentProducts}</h1>
        <p className="text-sm text-[#555] mb-8 px-2">
          {products.length < allProducts.length
            ? `Showing 1–${products.length} of ${allProducts.length} results`
            : `Showing all ${products.length} results`}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-14">
          {products.map((product: Product) => (
            <ProductCardWithProvider key={product.ID} product={product} />
          ))}
        </div>

        {products.length < allProducts.length && (
          <div className="text-center mt-12">
            <Link href="/products/" className="btn-zen">
              View all {allProducts.length} themes
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
