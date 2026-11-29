import { unstable_cache } from "next/cache";
import { Product, Variant } from "@prisma/client";
import prisma from "@/lib/prisma";

export type ProductWithVariants = Product & { variants: Variant[] };

// Товари для карток каталогу й головної, отримані на сервері, щоб посилання
// на товари були в HTML. Довгі текстові поля не потрібні карткам і лише
// збільшують сторінку, тому їх не передаємо. Повні дані клієнт усе одно
// підвантажує з /api/product/get-all.
export const getCardProducts = unstable_cache(
  async (): Promise<ProductWithVariants[]> => {
    const products = await prisma.product.findMany({
      include: { variants: true },
      omit: {
        mainDescription: true,
        description: true,
        features: true,
        purpose: true,
        components: true,
        additional: true,
      },
    });

    return products.map((product) => ({
      ...product,
      mainDescription: "",
      description: null,
      features: null,
      purpose: null,
      components: null,
      additional: null,
    }));
  },
  ["card-products"],
  { revalidate: 300, tags: ["products"] }
);
