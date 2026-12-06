"use client";

import { useAppDispatch } from "../../store/hooks";
import { addToCart } from "../../store/slices/cartSlice";
import { Product } from "../../../types/Product";
import { useLocalization } from "../../context/LocalizationContext";
import { showMiniCart } from "../../utils/MiniCartController";

interface Props {
  product: Product;
  label?: string;
}

export default function AddToCartButton({ product, label }: Props) {
  const dispatch = useAppDispatch();
  const { labels } = useLocalization();

  const handleAddToCart = () => {
    dispatch(addToCart(product));

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Show mini cart popup
    showMiniCart();
  };

  return (
    <button
      onClick={handleAddToCart}
      className="btn-zen w-full sm:w-auto"
    >
      {label || labels.addToCart || "Add to Cart"}
    </button>
  );
}
