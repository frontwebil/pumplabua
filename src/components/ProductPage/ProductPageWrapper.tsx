"use client";

import "@/components/ProductPage/ProductPage.css";
import dynamic from "next/dynamic";
import { useLayoutEffect } from "react";
import { useDispatch } from "react-redux";
import { setCurrentProduct } from "@/redux/pamplabua/slices/productPageSlice";
import { ProductSafe } from "@/types/ProductSafe";
import { ProductPageContext } from "./ProductPageContext";
import { ProductPageImages } from "./ProductPageImages/ProductPageImages";
import { ProductPageInfo } from "./ProductPageInfo/ProductPageInfo";
import { ProductPageDescriptionInfo } from "./ProductPageInfo/ProductPageDescriptionInfo";

const TopSellers = dynamic(
  () =>
    import("../TopSellers/TopSellers").then((mod) => ({
      default: mod.TopSellers,
    })),
  { ssr: false }
);

export function ProductPageWrapper({ product }: { product: ProductSafe }) {
  const dispatch = useDispatch();

  useLayoutEffect(() => {
    dispatch(setCurrentProduct(product));
  }, [product, dispatch]);

  return (
    <ProductPageContext.Provider value={product}>
      <div className="product-page-wrapper">
        <ProductPageImages />
        <ProductPageInfo />
      </div>
      <ProductPageDescriptionInfo />
      <TopSellers />
    </ProductPageContext.Provider>
  );
}
