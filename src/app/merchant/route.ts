import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { SITE_URL, extractGtin, productUrl } from "@/lib/seo";

export async function GET() {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
    },
    include: {
      variants: true,
    },
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>PumpLab UA</title>
<link>${SITE_URL}</link>
<description>Pamplabua Sitemap</description>

${products
  .map((product: any) => {
    const variant =
      product.variants.find((v: any) => v.isMain) || product.variants[0];

    if (!variant || !product.slug) return "";

    const gtin = extractGtin(product.name);

    const price =
      variant.discount > 0
        ? Math.ceil(variant.price - variant.price * (variant.discount / 100))
        : variant.price;

    return `
<item>
  <g:id>${variant.id}</g:id>
<g:item_group_id>${product.id}</g:item_group_id>
  <g:title><![CDATA[${product.name}]]></g:title>
  <g:description><![CDATA[${product.mainDescription}]]></g:description>
  <g:link>${productUrl(product.slug)}</g:link>
  <g:image_link>${variant.images?.[0]}</g:image_link>

  <g:availability>${variant.inStock ? "in_stock" : "out_of_stock"}</g:availability>
  <g:price>${price} UAH</g:price>

  <g:brand><![CDATA[${product.producer || "PumpLab"}]]></g:brand>${gtin ? `
  <g:gtin>${gtin}</g:gtin>` : ""}
  <g:condition>new</g:condition>

</item>`;
  })
  .join("")}

</channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
