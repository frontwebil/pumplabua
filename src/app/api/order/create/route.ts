/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createWayForPayForm } from "@/lib/wayforpay";
import { OrderPayType } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getOrderEmailTemplate } from "@/lib/orderEmail";
import { sendMail } from "@/lib/sendEmail";
import { isValidUaPhone, normalizeUaPhone } from "@/lib/phone";

const MAX_QUANTITY = 50;
const OBJECT_ID_RE = /^[a-f0-9]{24}$/i;

function badRequest(message: string) {
  return NextResponse.json({ success: false, error: message }, { status: 400 });
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return badRequest("Некоректні дані замовлення");
  }

  const {
    orderProducts,
    name,
    surname,
    middleName,
    phoneNumber,
    email,
    delivery,
    villageCity,
    street,
    department,
    typeOfPay,
  } = body;

  if (typeof phoneNumber !== "string" || !isValidUaPhone(phoneNumber)) {
    return badRequest("Вкажіть повний номер телефону у форматі +380XXXXXXXXX");
  }

  // ✅ VALIDATE CART (from client we trust only variant id + quantity)
  if (!Array.isArray(orderProducts) || orderProducts.length === 0) {
    return badRequest("Кошик порожній");
  }

  const cartLines: { variantId: string; quantity: number }[] = [];
  for (const p of orderProducts) {
    const variantId = p?.selectedVariant?.id;
    const quantity = p?.quantityProduct;

    if (typeof variantId !== "string" || !OBJECT_ID_RE.test(variantId)) {
      return badRequest("Товар у кошику не знайдено. Оновіть кошик.");
    }
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    ) {
      return badRequest(
        `Кількість товару має бути цілим числом від 1 до ${MAX_QUANTITY}`
      );
    }

    cartLines.push({ variantId, quantity });
  }

  // ✅ LOAD VARIANTS FROM DB
  const ids = [...new Set(cartLines.map((l) => l.variantId))];
  const variants = await prisma.variant.findMany({
    where: { id: { in: ids } },
    include: { product: true },
  });
  const variantsById = new Map(variants.map((v) => [v.id, v]));

  // ✅ PREPARE ITEMS (prices from DB only)
  const items = [];
  for (const line of cartLines) {
    const v = variantsById.get(line.variantId);

    if (!v) {
      return badRequest("Товар у кошику не знайдено. Оновіть кошик.");
    }
    if (!v.product.isActive) {
      return badRequest(`Товар «${v.product.name}» більше не продається`);
    }
    if (!v.inStock) {
      return badRequest(`Товару «${v.product.name}» немає в наявності`);
    }

    const finalPrice = v.discount
      ? Math.ceil(v.price * (1 - v.discount / 100))
      : v.price;

    items.push({
      name: v.product.name,
      producer: v.product.producer,
      category: v.product.category,
      slug: v.product.slug,
      flavor: v.flavor,
      amount: v.amount ?? 0,
      unitType: v.unitType,
      sizeAmount: v.sizeAmount,
      price: v.price,
      discount: v.discount,
      images: v.images,
      quantity: line.quantity,
      finalPrice,
    });
  }

  // ✅ REAL TOTAL (for prod later)
  const realTotal = items.reduce(
    (sum, i) => sum + i.finalPrice * i.quantity,
    0
  );

  const deliveryPrice = 0;
  const orderRef = `PUMPLAB-${Date.now()}`;

  const payType: OrderPayType =
    typeOfPay === "when received"
      ? OrderPayType.when_received
      : OrderPayType.online;

  const order = await prisma.order.create({
    data: {
      orderRef,
      name,
      surname,
      middleName,
      phoneNumber: normalizeUaPhone(phoneNumber),
      email: typeof email === "string" && email.trim() ? email.trim() : null,
      delivery,
      villageCity,
      street,
      department,
      typeOfPay: payType,
      totalPrice: realTotal,
      deliveryPrice: deliveryPrice,
      discount: 0,
      status: typeOfPay === "online" ? "PENDING" : typeOfPay === 'vet_sport' ? "VET_SPORT" : "NEW",
      items: {
        create: items,
      },
    },
  });

  if (order.email) {
    await sendMail({
      to: order.email,
      subject:
        order.status === "PENDING"
          ? "⏳ Очікується оплата — Pamplabua"
          : "✅ Замовлення прийнято — Pamplabua",
      html: getOrderEmailTemplate({
        name: order.name,
        orderRef: order.orderRef!,
        status: order.status,
        total: order.totalPrice + order.deliveryPrice,
      }),
    });
  }

  // ✅ OFFLINE PAYMENT
  if (typeOfPay === "when received" || typeOfPay === 'vet_sport') {
    return NextResponse.json({ success: true, payment: "offline", orderRef });
  }

  // ✅ ONLINE PAYMENT
  const form = createWayForPayForm(order, items).form;

  return NextResponse.json({ success: true, payment: "online", form });
}
