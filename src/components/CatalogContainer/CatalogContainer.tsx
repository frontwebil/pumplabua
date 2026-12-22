"use client";

import { useProducts } from "@/custom-hooks/fetchProducts";
import { CatalogCards } from "../CatalogCards/CatalogCards";
import { FilterComponent } from "../FilterComponent/FilterComponent";
import "./CatalogContainer.css";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import type { ProductWithVariants } from "@/lib/products";
import { setProducts } from "@/redux/pamplabua/slices/productsSlice";
import { RootState } from "@/redux/pamplabua/store";

export function CatalogContainer({
  initialProducts,
}: {
  initialProducts: ProductWithVariants[];
}) {
  const { data } = useProducts();
  // До відповіді API (і на сервері) показуємо товари, отримані сервером
  const products: ProductWithVariants[] = data ?? initialProducts;
  const dispatch = useDispatch();
  const { filteredProducts } = useSelector(
    (store: RootState) => store.productsSlice
  );
  useEffect(() => {
    if (products) {
      dispatch(setProducts(products));
    }
  }, [products, dispatch]);

  const currentProducts =
    filteredProducts.length < 1 ? products : filteredProducts;


  return (
    <>
      <div className="catalog-container">
        <FilterComponent />
        <CatalogCards products={currentProducts}/>
      </div>
    </>
  );
}
