import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import redirectsConfig from "../../../configs/redirects.json";
import getProducts, { getProductBySlug } from "../../utils/getProducts";
import { getCurrencySymbol } from "../../utils/getCurrencySymbol";
import ProductLightbox from "../../components/products/ProductLightbox";
import { getLocalization } from "../../utils/getLocalization";
import AddToCartButtonWrapper from "../../components/products/AddToCartButtonWrapper";
import PayPalExpressButtonWrapper from "@/app/components/paypal/PayPalExpressButtonWrapper";

type AsyncParams = Promise<{ slug?: string }>;

const localeData = getLocalization();

// Pre-render every product page at build time
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.Slug }));
}

export async function generateMetadata({ params }: { params: AsyncParams }): Promise<Metadata> {
  const { slug } = await params;
  const product = slug ? getProductBySlug(slug) : undefined;

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.Title} – ${localeData.siteName}`,
    description: product.ShortDescription,
    alternates: { canonical: `/product/${product.Slug}/` },
    openGraph: {
      title: product.Title,
      description: product.ShortDescription,
      url: `/product/${product.Slug}/`,
      images: [product.FeatureImageURL],
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: { params: AsyncParams }) {
  const { slug } = await params;
  if (!slug) return notFound();

  const product = getProductBySlug(slug);
  if (!product || !product.Enabled) {
    // Old WooCommerce product URLs: free version -> premium version, anything else -> shop
    const productRedirects: Record<string, string> = redirectsConfig.products;
    let key = slug;
    try { key = decodeURIComponent(slug); } catch {}
    permanentRedirect(productRedirects[key] || "/products/");
  }

  const currency = getCurrencySymbol(product.Currency);
  const effectivePrice = product.SalePrice || product.RegularPrice;
  const isFree = parseFloat(effectivePrice) === 0;
  const hasSalePrice =
    !!product.SalePrice &&
    product.SalePrice.trim() !== "" &&
    parseFloat(product.SalePrice) !== parseFloat(product.RegularPrice);

  const buyLabel = `${localeData.labels.buyNow || "Buy Now"}: ${currency}${effectivePrice}`;

  // Structured data for search engines
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.Title,
    description: product.ShortDescription,
    image: `${localeData.siteUrl || ""}${product.FeatureImageURL}`,
    brand: { "@type": "Brand", name: localeData.siteName },
    offers: {
      "@type": "Offer",
      price: effectivePrice,
      priceCurrency: product.Currency,
      availability: "https://schema.org/InStock",
      url: `${localeData.siteUrl || ""}/product/${product.Slug}/`,
    },
  };

  return (
    <section className="py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="max-w-[1180px] mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {/* LEFT: images */}
          <ProductLightbox images={[product.FeatureImageURL, ...product.ProductImageGallery]} />

          {/* RIGHT: summary */}
          <div>
            <h1 className="text-[26px] md:text-[30px] leading-tight text-[var(--zen-heading)] text-center">
              {product.Title}
            </h1>

            <p className="mt-5 text-[#434343]">{product.ShortDescription}</p>

            <div className="mt-5 text-2xl text-[var(--zen-heading)]">
              {isFree ? (
                <span className="text-[var(--zen-green-dark)]">FREE</span>
              ) : hasSalePrice ? (
                <>
                  <span className="text-[#999] line-through mr-2">
                    {currency}
                    {product.RegularPrice}
                  </span>
                  {currency}
                  {product.SalePrice}
                </>
              ) : (
                <>
                  {currency}
                  {product.RegularPrice}
                </>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-start gap-3">
              {isFree && product.DownloadURL ? (
                <a href={product.DownloadURL} target="_blank" rel="noopener noreferrer" className="btn-zen">
                  Download Now
                </a>
              ) : !isFree ? (
                <AddToCartButtonWrapper product={product} label={buyLabel} />
              ) : null}

              {product.DemoURL && (
                <a href={product.DemoURL} target="_blank" rel="noopener noreferrer" className="btn-zen-grey">
                  {localeData.labels.livePreview || "Live Preview"}
                </a>
              )}
            </div>

            {!isFree && (
              <div className="mt-5 max-w-[260px]">
                <PayPalExpressButtonWrapper product={product} />
              </div>
            )}

          </div>
        </div>

        {/* LONG DESCRIPTION */}
        <div className="mt-12 border-t border-[#eee] pt-8">
          <h2 className="text-[26px] text-[var(--zen-heading)] mb-6">{localeData.labels.productDetails || "Description"}</h2>
          <div className="zen-content" dangerouslySetInnerHTML={{ __html: product.LongDescription }} />
        </div>
      </div>
    </section>
  );
}
