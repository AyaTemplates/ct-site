"use client";

import Link from "next/link";
import Image from "next/image";
import { getCurrencySymbol } from "../../utils/getCurrencySymbol";
import { Product } from "../../../types/Product";
import { useAppDispatch } from "../../store/hooks";
import { addToCart } from "../../store/slices/cartSlice";
import { useLocalization } from "../../context/LocalizationContext";
import { showMiniCart } from "../../utils/MiniCartController";

interface ProductCardProps {
  product: Product;
}

// CustomizableThemes shop item: large square mockup image, title below, then price & actions
export default function ProductCard({ product }: ProductCardProps) {
  const effectivePrice = parseFloat(product.SalePrice || product.RegularPrice);
  const isFree = effectivePrice === 0;
  const hasDiscount =
    !!product.SalePrice && parseFloat(product.SalePrice) < parseFloat(product.RegularPrice);
  const currencySymbol = getCurrencySymbol(product.Currency);
  const dispatch = useAppDispatch();
  const { labels } = useLocalization();

  const handleAddToCart = () => {
    dispatch(addToCart(product));
    window.scrollTo({ top: 0, behavior: "smooth" });
    showMiniCart();
  };

  return (
    <div className="flex flex-col items-center text-center">
      <Link href={`/product/${product.Slug}`} className="group block w-full">
        <div className="w-full max-w-[460px] mx-auto overflow-hidden border border-[#eee]">
          <Image
            src={product.FeatureImageURL}
            alt={product.Title}
            width={800}
            height={800}
            sizes="(max-width: 768px) 100vw, 460px"
            className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
        <h2 className="mt-4 text-[16px] leading-snug text-[var(--zen-heading)] group-hover:text-[var(--zen-green)] transition-colors min-h-[3em] px-2">
          {product.Title}
        </h2>
      </Link>

      <div className="mt-3 text-lg">
        {isFree ? (
          <span className="text-[var(--zen-green-dark)]">FREE</span>
        ) : hasDiscount ? (
          <>
            <span className="text-[#999] line-through mr-2">
              {currencySymbol}
              {product.RegularPrice}
            </span>
            <span className="text-[var(--zen-heading)]">
              {currencySymbol}
              {product.SalePrice}
            </span>
          </>
        ) : (
          <span className="text-[var(--zen-heading)]">
            {currencySymbol}
            {product.RegularPrice}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {isFree && product.DownloadURL ? (
          <a href={product.DownloadURL} target="_blank" rel="noopener noreferrer" className="btn-zen">
            Download
          </a>
        ) : !isFree ? (
          <button onClick={handleAddToCart} className="btn-zen">
            {labels.addToCart || "Add to Cart"}
          </button>
        ) : null}

        {product.DemoURL && (
          <a href={product.DemoURL} target="_blank" rel="noopener noreferrer" className="btn-zen-grey">
            {labels.livePreview || "Live Preview"}
          </a>
        )}
      </div>
    </div>
  );
}
