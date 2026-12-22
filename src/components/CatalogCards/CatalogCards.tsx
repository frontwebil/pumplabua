"use client";

import "@/components/CatalogCards/CatalogCards.css";
import { ProductCard } from "../ProductCard/ProductCard";
import { Spinner } from "../Spinner/Spinner";
import { Product, Variant } from "@prisma/client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { IoIosArrowForward, IoIosArrowBack } from "react-icons/io";
import { PiFaders } from "react-icons/pi";
import { useRouter, useSearchParams } from "next/navigation";
import { useWindowWidth } from "@/custom-hooks/useWidth";
import { useDispatch } from "react-redux";
import { toogleIsOpenMobileFilter } from "@/redux/pamplabua/slices/uiSlice";
import { SelectedFilters } from "../FilterComponent/SelectedFilters";
import { FaSort } from "react-icons/fa";

type ProductType = Product & { variants: Variant[] };

function getPrice(product: ProductType): number {
  const mainVariant =
    product.variants.find((v) => v.isMain) || product.variants[0];
  return mainVariant.price;
}

export function CatalogCards({
  products,
  title = "уся продукція",
  showFiltersUi = true,
  emptyText = "Товари не знайдені",
  enablePagination = true,
}: {
  products: ProductType[];
  title?: string;
  showFiltersUi?: boolean;
  emptyText?: string;
  enablePagination?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const width = useWindowWidth();
  const dispatch = useDispatch();

  const [isOpenSortMenu, setIsOpenSortMenu] = useState(false);
  const [sortType, setSortType] = useState<
    "hits" | "newest" | "oldest" | "priceLow" | "priceHigh"
  >("hits");

  const itemsPerPage =
    enablePagination ? (width && width < 661 ? 20 : 15) : products.length || 1;

  const pageFromUrl = enablePagination
    ? Number(searchParams.get("page")) || 1
    : 1;
  const [currentPage, setCurrentPage] = useState(pageFromUrl);

  const sortRef = useRef<HTMLDivElement | null>(null);

  const isLoading = !products;

  // ---------- СОРТУВАННЯ (працює навіть якщо products = [] або undefined) ----------
  const sortedProducts: ProductType[] = products
    ? [...products].sort((a, b) => {
        switch (sortType) {
          case "hits":
            return Number(b.isBestseller) - Number(a.isBestseller);
          case "newest":
            return (
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
          case "oldest":
            return (
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );
          case "priceLow":
            return getPrice(a) - getPrice(b);
          case "priceHigh":
            return getPrice(b) - getPrice(a);
          default:
            return 0;
        }
      })
    : [];

  const totalPages = Math.max(
    1,
    sortedProducts.length > 0
      ? Math.ceil(sortedProducts.length / itemsPerPage)
      : 1
  );

  // --- СИНХРОНІЗАЦІЯ З URL (якщо зміниться ?page=...) ---
  useEffect(() => {
    if (!enablePagination) return;

    const urlPage = Number(searchParams.get("page")) || 1;
    const safePage = !Number.isNaN(urlPage) && urlPage > 0 ? urlPage : 1;

    if (safePage !== currentPage) {
      setCurrentPage(safePage);
    }
  }, [searchParams, currentPage, enablePagination]);

  const updatePageInUrl = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.replace(`?${params.toString()}`);
  };

  const pageHref = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    return `?${params.toString()}`;
  };

  // --- ПІСЛЯ ЗМІНИ НАБОРУ ТОВАРІВ (ФІЛЬТРИ) → СКИДАЄМО НА 1 ---
  // Не на першому рендері, щоб пряме посилання ?page=N відкривало сторінку N
  const listKey = useMemo(
    () => (products ?? []).map((p) => p.id).join(","),
    [products]
  );
  const prevListKey = useRef(listKey);

  useEffect(() => {
    if (!enablePagination || prevListKey.current === listKey) return;
    prevListKey.current = listKey;
    setCurrentPage(1);
    updatePageInUrl(1);
  }, [listKey, enablePagination]);

  // Якщо сторінок стало менше (напр. на мобільному 20 товарів на сторінку)
  const safeCurrentPage = Math.min(currentPage, totalPages);

  // Спінер показуємо тільки коли products ще немає
  if (isLoading)
    return (
      <div className="Spinner-container">
        <Spinner />
      </div>
    );

  // ---------- ПАГІНАЦІЯ ДЛЯ ВЖЕ ВІДСОРТОВАНИХ ----------
  const indexOfLast = safeCurrentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentProducts = sortedProducts.slice(indexOfFirst, indexOfLast);
  const end = Math.min(indexOfLast, products.length);

  function getPaginationRange(currentPage: number, totalPages: number) {
    const delta = 1;
    const range: number[] = [];
    const rangeWithDots: (number | string)[] = [];

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        range.push(i);
      }
    }

    let prev: number | null = null;
    for (let i of range) {
      if (prev !== null) {
        if (i - prev === 2) {
          rangeWithDots.push(prev + 1);
        } else if (i - prev > 2) {
          rangeWithDots.push("...");
        }
      }
      rangeWithDots.push(i);
      prev = i;
    }

    return rangeWithDots;
  }

  const pagination = getPaginationRange(safeCurrentPage, totalPages);

  const handlePageChange = (num: number) => {
    if (num < 1 || num > totalPages) return;
    setCurrentPage(num);
    if (enablePagination) {
      updatePageInUrl(num);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSortChange = (
    type: "hits" | "newest" | "oldest" | "priceLow" | "priceHigh"
  ) => {
    setSortType(type);
    if (enablePagination) {
      handlePageChange(1);
    }
    setIsOpenSortMenu(false);
  };

  return (
    <div className="catalog-cards-container">
      <div className="catalog-cards-container-top">
        <div className="catalog-cards-container-top-left">
          <h2 className="fs-xl font-bold uppercase">{title}</h2>
          <span className="fs-sm" style={{ color: "#4F5052" }}>
            Показано {end} / {products.length}
          </span>
        </div>
        {showFiltersUi && (
          <div className="selected-filter-mobile">
            <SelectedFilters />
          </div>
        )}
        <div className="Catalog-top-right-wrap-container">
          <div className="Catalog-top-right-wrap">
            <div className="Catalog-top-right-wrap-sort-text">
              <FaSort color="#0339f4" />
              <p>Сортувати:</p>
            </div>

            <div className="Catalog-top-right-wrap-sort-wrapper" ref={sortRef}>
              <div
                className="Catalog-top-right-wrap-sort-wrapper-text"
                onClick={() => setIsOpenSortMenu((prev) => !prev)}
              >
                <p>
                  {
                    {
                      hits: "Хіти продажу",
                      newest: "Найновіші",
                      oldest: "Найстаріші",
                      priceLow: "Ціна: від низької",
                      priceHigh: "Ціна: від високої",
                    }[sortType]
                  }
                </p>

                <IoIosArrowForward />
              </div>

              {isOpenSortMenu && (
                <div className="Catalog-top-right-wrap-sort-wrapper-menu">
                  <p
                    className={`Catalog-top-right-wrap-sort-wrapper-menu-button ${
                      sortType === "hits" ? "actual" : ""
                    }`}
                    onClick={() => handleSortChange("hits")}
                  >
                    Хіти продажу
                  </p>

                  <p
                    className={`Catalog-top-right-wrap-sort-wrapper-menu-button ${
                      sortType === "newest" ? "actual" : ""
                    }`}
                    onClick={() => handleSortChange("newest")}
                  >
                    Найновіші
                  </p>

                  <p
                    className={`Catalog-top-right-wrap-sort-wrapper-menu-button ${
                      sortType === "oldest" ? "actual" : ""
                    }`}
                    onClick={() => handleSortChange("oldest")}
                  >
                    Найстаріші
                  </p>

                  <p
                    className={`Catalog-top-right-wrap-sort-wrapper-menu-button ${
                      sortType === "priceLow" ? "actual" : ""
                    }`}
                    onClick={() => handleSortChange("priceLow")}
                  >
                    Ціна: Від низької до високої
                  </p>

                  <p
                    className={`Catalog-top-right-wrap-sort-wrapper-menu-button ${
                      sortType === "priceHigh" ? "actual" : ""
                    }`}
                    onClick={() => handleSortChange("priceHigh")}
                  >
                    Ціна: Від високої до низької
                  </p>
                </div>
              )}
            </div>
          </div>

          {showFiltersUi && (
            <div
              className="Filter-mobile-button"
              onClick={() => dispatch(toogleIsOpenMobileFilter())}
            >
              <PiFaders />
              <p>Фільтр</p>
            </div>
          )}
        </div>
      </div>

      {/* PRODUCTS */}
      <div className="catalog-cards">
        {currentProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}

        {currentProducts.length === 0 && (
          <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>
            {emptyText}
          </p>
        )}
      </div>

      {/* PAGINATION */}
      {enablePagination && totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-button"
            disabled={safeCurrentPage === 1}
            onClick={() => handlePageChange(safeCurrentPage - 1)}
          >
            <IoIosArrowBack />
            <p>Назад</p>
          </button>

          <div>
            {pagination.map((item, i) =>
              item === "..." ? (
                <span key={i} className="dots">
                  ...
                </span>
              ) : (
                // Посилання, а не кнопка: так пошукові роботи бачать усі сторінки каталогу
                <Link
                  key={i}
                  href={pageHref(item as number)}
                  scroll={false}
                  className={`pagination-page ${
                    safeCurrentPage === item ? "active" : ""
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    handlePageChange(item as number);
                  }}
                >
                  {item}
                </Link>
              )
            )}
          </div>

          <button
            className="pagination-button"
            disabled={safeCurrentPage === totalPages}
            onClick={() => handlePageChange(safeCurrentPage + 1)}
          >
            <p>Далі</p>
            <IoIosArrowForward />
          </button>
        </div>
      )}
    </div>
  );
}
