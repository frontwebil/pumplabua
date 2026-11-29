// import { Advantages } from "@/components/Advantages/Advantages";
import { Energy } from "@/components/Energy/Energy";
// import { EnergyForGoals } from "@/components/EnergyForGoals/EnergyForGoals";
import { Hero } from "@/components/Hero/Hero";
// import { PartnerInGoal } from "@/components/PartnerInGoal/PartnerInGoal";
import { ProductsCategory } from "@/components/ProductsCategory/ProductsCategory";
import { TopSellers } from "@/components/TopSellers/TopSellers";
// import { WhyChoose } from "@/components/WhyChoose/WhyChoose";
import { getCardProducts } from "@/lib/products";

export const revalidate = 300;

// Товари в Redux завантажує Header (useProducts + setProducts) на кожній сторінці
export default async function Home() {
  const products = await getCardProducts();
  const topSellers = products.filter((p) => p.isBestseller);

  return (
    <>
      <Hero />
      {/* <Advantages /> */}
      <ProductsCategory />
      <Energy />
      <TopSellers initialProducts={topSellers} />
      {/* <EnergyForGoals /> */}
      {/* <div className="bgBetweenBlack"></div> */}
      {/* <WhyChoose /> */}
      {/* <div className="bgBetweenBlack"></div> */}
      {/* <PartnerInGoal /> */}
      {/* <div className="bgBetweenBlack"></div> */}
    </>
  );
}
