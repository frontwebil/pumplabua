import "@/components/ProductPage/ProductPageInfo/ProductPageInfo.css";
import { ProductVariantSelector } from "./ProductVariantSelector";
import { ProductPagePrice } from "./ProductPagePrice";
import { useProductPage } from "../ProductPageContext";

export function ProductPageInfo() {
  const { currentProduct } = useProductPage();

  return (
    <div className="ProductPageInfo">
      <h1 className="ProductPageInfo-title">{currentProduct?.name}</h1>
      <h2 className="ProductPageInfo-catagory-producer">
        {currentProduct?.category} / {currentProduct?.producer}
      </h2>
      <p className="productPageInfo-short-decsription">
        {currentProduct?.mainDescription}
      </p>
      <ProductVariantSelector />
      <ProductPagePrice />
    </div>
  );
}
