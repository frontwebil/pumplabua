import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";
import { SITE_URL, productUrl } from "@/lib/seo";
import { SITE_LINKS } from "@/site-config/site.config";

export const revalidate = 43200; // 12 годин

const STATIC_PAGES: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
  { url: `${SITE_URL}${SITE_LINKS.CATALOG}`, changeFrequency: "daily", priority: 0.9 },
  { url: `${SITE_URL}${SITE_LINKS.ABOUT_PAGE}`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${SITE_URL}${SITE_LINKS.CONTACTS}`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${SITE_URL}${SITE_LINKS.ORDERS_INFO}`, changeFrequency: "monthly", priority: 0.5 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
    },
    select: {
      slug: true,
      updatedAt: true,
    },
  });

  const productPages: MetadataRoute.Sitemap = products
    .filter((product) => product.slug)
    .map((product) => ({
      url: productUrl(product.slug!),
      lastModified: product.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...STATIC_PAGES, ...productPages];
}
