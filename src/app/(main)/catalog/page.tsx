import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { CatalogContainer } from "@/components/CatalogContainer/CatalogContainer";
import { HeroTemplateSmall } from "@/components/HeroTemplate/HeroTemplateSmall";
import { getCardProducts } from "@/lib/products";

// Сторінка залежить від ?page=, тому рендериться на кожен запит
// (запит до БД кешується в getCardProducts)
export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const products = await getCardProducts();

  return (
    <div>
      <HeroTemplateSmall title="Каталог" bgImage="/Account/bg.png" />
      <Breadcrumbs
        links={[{ title: "Головна", href: "/" }, { title: "Увесь Каталог" }]}
      />

      <Suspense fallback={<div>завантаження...</div>}>
        <CatalogContainer initialProducts={products} />
      </Suspense>
    </div>
  );
}
