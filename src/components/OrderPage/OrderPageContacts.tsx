import {
  setName,
  setSurname,
  setMiddleName,
  setPhoneNumber,
  setEmail,
} from "@/redux/pamplabua/slices/orderSlice";
import { RootState } from "@/redux/pamplabua/store";
import { formatUaPhone } from "@/lib/phone";
import { useDispatch, useSelector } from "react-redux";
import { OrderField, orderFieldId } from "./orderValidation";

export function OrderPageContacts({ invalid }: { invalid: Set<OrderField> }) {
  const { name, surname, middleName, phoneNumber, email } = useSelector(
    (store: RootState) => store.OrderProductsSlice
  );
  const dispatch = useDispatch();
  return (
    <>
      <h2 className="font-bold uppercase fs-md">Контактні дані замовника</h2>

      <div className="OrderPage-content-row">
        <div className="OrderPage-content-group">
          <label htmlFor={orderFieldId("surname")}>Прізвище</label>
          <input
            id={orderFieldId("surname")}
            aria-invalid={invalid.has("surname")}
            type="text"
            autoComplete="family-name"
            placeholder="Паспортні дані"
            value={surname}
            onChange={(e) => dispatch(setSurname(e.target.value))}
          />
        </div>

        <div className="OrderPage-content-group">
          <label htmlFor={orderFieldId("name")}>Імʼя</label>
          <input
            id={orderFieldId("name")}
            aria-invalid={invalid.has("name")}
            type="text"
            autoComplete="given-name"
            placeholder="Паспортні дані"
            value={name}
            onChange={(e) => dispatch(setName(e.target.value))}
          />
        </div>

        <div className="OrderPage-content-group">
          <label htmlFor={orderFieldId("middleName")}>По-батькові</label>
          <input
            id={orderFieldId("middleName")}
            aria-invalid={invalid.has("middleName")}
            type="text"
            autoComplete="additional-name"
            placeholder="Паспортні дані"
            value={middleName}
            onChange={(e) => dispatch(setMiddleName(e.target.value))}
          />
        </div>
      </div>

      <div className="OrderPage-content-row">
        <div className="OrderPage-content-group">
          <label htmlFor={orderFieldId("phoneNumber")}>Номер телефону</label>
          <input
            id={orderFieldId("phoneNumber")}
            aria-invalid={invalid.has("phoneNumber")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+380 (00) 000 00 00"
            value={formatUaPhone(phoneNumber)}
            onChange={(e) =>
              dispatch(setPhoneNumber(formatUaPhone(e.target.value)))
            }
          />
        </div>

        <div className="OrderPage-content-group">
          <label htmlFor={orderFieldId("email")}>Email (необовʼязково)</label>
          <input
            id={orderFieldId("email")}
            aria-invalid={invalid.has("email")}
            type="email"
            autoComplete="email"
            placeholder="example@gmail.com"
            value={email}
            onChange={(e) => dispatch(setEmail(e.target.value))}
          />
        </div>
      </div>
    </>
  );
}
