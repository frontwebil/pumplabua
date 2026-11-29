"use client";

import { createContext, useContext } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/pamplabua/store";
import { ProductSafe } from "@/types/ProductSafe";

// Товар, отриманий сервером. Дає змогу відрендерити сторінку одразу в HTML,
// ще до того як товар потрапить у Redux (на сервері та під час гідратації).
export const ProductPageContext = createContext<ProductSafe | null>(null);

export function useProductPage() {
  const serverProduct = useContext(ProductPageContext);
  const state = useSelector((store: RootState) => store.productPageSlice);

  if (serverProduct && state.currentProduct?.id !== serverProduct.id) {
    return {
      ...state,
      currentProduct: serverProduct,
      selectedVariant:
        serverProduct.variants.find((v) => v.isMain) ??
        serverProduct.variants[0] ??
        null,
      quantityProduct: 1,
    };
  }

  return state;
}
