import { getUaNationalDigits } from "@/lib/phone";

export type OrderField =
  | "surname"
  | "name"
  | "middleName"
  | "phoneNumber"
  | "email"
  | "villageCity"
  | "department";

export type OrderFieldError = { field: OrderField; message: string };

type OrderFormValues = {
  surname: string;
  name: string;
  middleName: string;
  phoneNumber: string;
  email: string;
  delivery: string;
  villageCity: string;
  department: string;
  isCitySelected: boolean;
};

// DOM id of each field's input, used to focus the first invalid one.
export const orderFieldId = (field: OrderField) => `order-${field}`;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Errors in the order the fields appear on the page.
export function validateOrder(v: OrderFormValues): OrderFieldError[] {
  const errors: OrderFieldError[] = [];

  if (!v.surname.trim())
    errors.push({ field: "surname", message: "Вкажіть прізвище" });
  if (!v.name.trim()) errors.push({ field: "name", message: "Вкажіть імʼя" });
  if (!v.middleName.trim())
    errors.push({ field: "middleName", message: "Вкажіть по батькові" });

  const phoneDigits = getUaNationalDigits(v.phoneNumber).length;
  if (phoneDigits === 0) {
    errors.push({ field: "phoneNumber", message: "Вкажіть номер телефону" });
  } else if (phoneDigits < 9) {
    errors.push({
      field: "phoneNumber",
      message: "Номер телефону неповний — після +380 має бути 9 цифр",
    });
  }

  if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) {
    errors.push({
      field: "email",
      message: "Перевірте email — схоже, в адресі помилка",
    });
  }

  if (v.delivery !== "Самовивіз") {
    if (!v.villageCity.trim()) {
      errors.push({ field: "villageCity", message: "Вкажіть населений пункт" });
    } else if (!v.isCitySelected && !v.department.trim()) {
      errors.push({
        field: "villageCity",
        message: "Оберіть населений пункт зі списку",
      });
    } else if (!v.department.trim()) {
      errors.push({
        field: "department",
        message:
          v.delivery === "Поштомат" ? "Оберіть поштомат" : "Оберіть відділення",
      });
    }
  }

  return errors;
}
