"use client";

import { useEffect, useState } from "react";
import { OrderModalPrice } from "../OrderModal/OrderModalPrice";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/pamplabua/store";
import {
  setName,
  setSurname,
  setMiddleName,
  setPhoneNumber,
  setEmail,
  setOrderProducts,
} from "@/redux/pamplabua/slices/orderSlice";
import { OrderPageContacts } from "./OrderPageContacts";
import { OrderPageDelivery } from "./OrderPageDelivery";
import { PaymentMethod } from "./OrderPagePaymentType";
import { MdOutlineKeyboardArrowLeft } from "react-icons/md";
import Link from "next/link";
import { SITE_LINKS } from "@/site-config/site.config";
import { useRouter } from "next/navigation";
import { closeOrderModal } from "@/redux/pamplabua/slices/uiSlice";
import { toast } from "react-toastify";
import { SendMessageToTelegram } from "@/custom-hooks/sendMessageToTelegram";
import { formatUaPhone } from "@/lib/phone";
import { OrderField, orderFieldId, validateOrder } from "./orderValidation";

const ORDER_TOAST_ID = "order-validation";

// One error toast at a time: a new error replaces the text of the open one.
function showOrderError(message: string) {
  if (toast.isActive(ORDER_TOAST_ID)) {
    toast.update(ORDER_TOAST_ID, { render: message });
  } else {
    toast.error(message, { toastId: ORDER_TOAST_ID });
  }
}

type UserType = {
  name?: string | null;
  surname?: string | null;
  middleName?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
};

export function OrderPageContainer({ user }: { user: UserType | null }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [isCitySelected, setIsCitySelected] = useState(false);
  const router = useRouter();
  const {
    orderProducts,
    name,
    surname,
    middleName,
    phoneNumber,
    email,
    delivery,
    villageCity,
    department,
    typeOfPay,
  } = useSelector((store: RootState) => store.OrderProductsSlice);

  const orderFromRedux = {
    orderProducts,
    name,
    surname,
    middleName,
    phoneNumber,
    email,
    delivery,
    villageCity,
    street: "not-required",
    department,
    typeOfPay,
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = localStorage.getItem("cart");
        const cart = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(cart) || cart.length === 0) return;

        const items = cart.map((p) => ({
          variantId: p?.selectedVariant?.id,
          quantityProduct: p?.quantityProduct,
          productId: p?.id,
          flavor: p?.selectedVariant?.flavor ?? null,
          amount: p?.selectedVariant?.amount ?? null,
          unitType: p?.selectedVariant?.unitType ?? null,
          sizeAmount: p?.selectedVariant?.sizeAmount ?? null,
        }));

        const res = await fetch("/api/cart/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        });

        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;

        if (Array.isArray(data?.orderProducts)) {
          dispatch(setOrderProducts(data.orderProducts));
        }
      } catch {
        // ignore refresh failures
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  useEffect(() => {
    if (orderProducts.length < 1) {
      dispatch(closeOrderModal());
      router.replace(SITE_LINKS.CATALOG);
    }
  }, [orderProducts]);

  useEffect(() => {
    if (!user) return;

    if (user.name) dispatch(setName(user.name));
    if (user.surname) dispatch(setSurname(user.surname));
    if (user.middleName) dispatch(setMiddleName(user.middleName));
    if (user.phoneNumber)
      dispatch(setPhoneNumber(formatUaPhone(user.phoneNumber)));
    if (user.email) dispatch(setEmail(user.email));
  }, [user, dispatch]);

  const totalPrice = orderProducts.reduce((sum, el) => {
    const price = el.selectedVariant.discount
      ? Math.ceil(
          el.selectedVariant.price * (1 - el.selectedVariant.discount / 100),
        )
      : el.selectedVariant.price;

    return sum + price * el.quantityProduct;
  }, 0);

  const deliveryPrice = totalPrice >= 3000 ? 0 : 89;

  // Errors are recomputed live, so a field's red highlight disappears as
  // soon as it is fixed; they are only shown after the first submit attempt.
  const fieldErrors = validateOrder({
    surname,
    name,
    middleName,
    phoneNumber,
    email,
    delivery,
    villageCity,
    department,
    isCitySelected,
  });
  const invalidFields = new Set<OrderField>(
    showErrors ? fieldErrors.map((e) => e.field) : [],
  );

  const handleOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    // ✅ ВАЛІДАЦІЯ ПОЛІВ: тост + фокус на першому невірному полі
    setShowErrors(true);
    const [firstError] = fieldErrors;
    if (firstError) {
      showOrderError(firstError.message);
      const input = document.getElementById(orderFieldId(firstError.field));
      input?.scrollIntoView({ block: "center" });
      input?.focus({ preventScroll: true });
      return;
    }

    if (!typeOfPay) {
      showOrderError("Оберіть спосіб оплати");
      return;
    }

    if (orderProducts.length === 0) {
      showOrderError("Кошик порожній");
      return;
    }

    // ✅ ВІДПРАВКА
    setLoading(true);

    let data;
    try {
      const res = await fetch("/api/order/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderFromRedux),
      });
      data = await res.json();
      if (!res.ok || !data?.success) {
        showOrderError(data?.error || "Не вдалося оформити замовлення");
        setLoading(false);
        return;
      }
    } catch {
      showOrderError("Не вдалося оформити замовлення. Перевірте інтернет");
      setLoading(false);
      return;
    }

    const htmlSend = `
    ${typeOfPay === "vet_sport" ? "Оплата по Вет Спорту" : ""}
  <b>Нове повідомлення з сайту:</b>
  <b>У вас нове замовлення!</b>\n
      `;
    await SendMessageToTelegram({ htmlSend });

    if (data.payment === "offline") {
      router.push(`/order/success?ref=${data.orderRef}`);
      return;
    }

    const div = document.createElement("div");
    div.innerHTML = data.form;
    document.body.appendChild(div);

    const form = document.querySelector(
      'form[name="wayforpay"]',
    ) as HTMLFormElement;

    form.submit();
  };

  return (
    <form onSubmit={handleOrder} noValidate>
      <div className="container">
        <div className="OrderPage-content">
          {/* КОНТАКТИ */}
          <OrderPageContacts invalid={invalidFields} />
          {/* ДОСТАВКА */}
          <OrderPageDelivery
            deliveryPrice={deliveryPrice}
            isCitySelected={isCitySelected}
            setIsCitySelected={setIsCitySelected}
            invalid={invalidFields}
          />
          {/* Тип оплати */}
          <PaymentMethod />
        </div>

        {/* ПРАВИЙ БЛОК */}
        <div className="OrderPage-content-price-count">
          <OrderModalPrice />
        </div>
      </div>
      <div className="container">
        <div className="OrderPage-content-buttons">
          <Link href={SITE_LINKS.CATALOG} className="button-back">
            <MdOutlineKeyboardArrowLeft />
            <span>Назад</span>
          </Link>
          <button className="OrderPage-order-button">
            {loading
              ? "Оформлюємо замовлення..."
              : typeOfPay == "when received"
                ? "Оформити замовлення"
                : typeOfPay == "vet_sport" ? "Оформити замовлення" : "Перейти до оплати"}
            {}
          </button>
        </div>
      </div>
    </form>
  );
}
