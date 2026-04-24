"use client";

import { useLocale } from "./LocaleProvider";
import { useRouter, useSearchParams, usePathname } from "next/navigation";

export default function SortSelect() {
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSort = searchParams.get("sort") || "cheapest";

  const options = [
    { value: "cheapest", label: t.sort.cheapest },
    { value: "expensive", label: t.sort.expensive },
    { value: "newest", label: t.sort.newest },
    { value: "alphabetical", label: t.sort.alphabetical },
  ];

  const updateSort = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", value);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-slate-600">{t.sort.label}:</label>
      <select
        value={currentSort}
        onChange={(e) => updateSort(e.target.value)}
        className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}