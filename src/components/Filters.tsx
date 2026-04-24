"use client";

import { useLocale } from "./LocaleProvider";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState } from "react";

interface FiltersProps {
  brands: string[];
}

export default function Filters({ brands }: FiltersProps) {
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const currentBrand = searchParams.get("brand") || "";

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("page");
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const applyPrice = () => {
    if (minPrice) updateFilter("minPrice", minPrice);
    if (maxPrice) updateFilter("maxPrice", maxPrice);
  };

  const clearAll = () => {
    const params = new URLSearchParams();
    const search = searchParams.get("search");
    if (search) params.set("search", search);
    router.push(`${pathname}?${params.toString()}`);
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <aside className="w-full space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
          {t.filters.brand}
        </h3>
        <div className="space-y-1.5">
          <button
            onClick={() => updateFilter("brand", "")}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
              !currentBrand
                ? "bg-blue-50 text-blue-700 font-semibold"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.filters.all}
          </button>
          {brands.map((brand) => (
            <button
              key={brand}
              onClick={() => updateFilter("brand", brand)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                currentBrand === brand
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 pt-5">
        <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
          {t.filters.priceRange}
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder={t.filters.minPrice}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-slate-400 text-sm">–</span>
          <input
            type="number"
            placeholder={t.filters.maxPrice}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          onClick={applyPrice}
          className="mt-2 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {t.filters.apply}
        </button>
      </div>

      {(currentBrand || minPrice || maxPrice) && (
        <button
          onClick={clearAll}
          className="w-full py-2 border border-slate-300 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
        >
          {t.filters.clearAll}
        </button>
      )}
    </aside>
  );
}