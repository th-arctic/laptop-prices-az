"use client";

import { useLocale } from "./LocaleProvider";
import { useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import SortSelect from "./SortSelect";

interface Store {
  name: string;
  slug: string;
  website: string;
}

interface Product {
  id: string;
  rawName: string;
  price: number;
  priceOld: number | null;
  imageUrl: string | null;
  url: string;
  brand: string;
  store: Store;
}

interface ProductsResponse {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  brands: string[];
}

export default function ProductPageContent() {
  const { t, locale } = useLocale();
  const searchParams = useSearchParams();

  const [data, setData] = useState<ProductsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const search = searchParams.get("search") || "";
  const brand = searchParams.get("brand") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sort = searchParams.get("sort") || "cheapest";
  const page = parseInt(searchParams.get("page") || "1");

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (brand) params.set("brand", brand);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "24");

      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      setData(json);
    } catch (e) {
      setError(String(e));
    } finally {
      setIsLoading(false);
    }
  }, [search, brand, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const goToPage = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    window.location.href = `?${params.toString()}`;
  };

  const isDbError = error && (
    error.includes("DATABASE_URL") ||
    error.includes("database") ||
    error.includes("connection") ||
    error.includes("connect")
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-64 flex-shrink-0">
          <div className="lg:sticky lg:top-24">
            {data?.brands && data.brands.length > 0 && (
              <FiltersPanel brands={data.brands} />
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                {search
                  ? `"${search}" — ${data?.pagination?.total || 0} ${t.search.results}`
                  : `${data?.pagination?.total || 0} ${t.search.results}`}
              </h2>
            </div>
            <SortSelect />
          </div>

          {isDbError ? (
            <div className="text-center py-12 px-6">
              <span className="text-5xl block mb-4">⚠️</span>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">Database Not Connected</h3>
              <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
                The database is not configured. Follow the setup steps below to get started.
              </p>
              <div className="text-left bg-slate-50 border border-slate-200 rounded-xl p-6 max-w-lg mx-auto text-sm space-y-3">
                <h4 className="font-bold text-slate-700">Setup Steps:</h4>
                <ol className="list-decimal list-inside space-y-2 text-slate-600">
                  <li>Go to <span className="font-mono bg-slate-200 px-1 rounded">vercel.com</span> → your project → Storage</li>
                  <li>Create a <strong>Vercel Postgres</strong> database (free tier)</li>
                  <li>Connect it to your project — <code className="bg-slate-200 px-1 rounded">DATABASE_URL</code> is auto-set</li>
                  <li>Run in Vercel CLI: <code className="bg-slate-200 px-1 rounded">npx prisma migrate deploy</code></li>
                  <li>Trigger first scrape: <code className="bg-slate-200 px-1 rounded">curl -X POST https://your-site.vercel.app/api/scrape</code></li>
                </ol>
                <button
                  onClick={fetchProducts}
                  className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  {t.errors.retry}
                </button>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-500">{t.errors.fetchFailed}</p>
              <button
                onClick={fetchProducts}
                className="mt-2 text-blue-600 hover:underline text-sm"
              >
                {t.errors.retry}
              </button>
            </div>
          ) : (
            <ProductGridPanel
              products={data?.products || []}
              isLoading={isLoading}
            />
          )}

          {data && data.pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm disabled:opacity-40 hover:bg-slate-50 transition-colors"
              >
                ←
              </button>
              {Array.from({ length: Math.min(data.pagination.totalPages, 7) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => goToPage(p)}
                    className={`px-3 py-2 rounded-lg text-sm border transition-colors ${
                      page === p
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= data.pagination.totalPages}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm disabled:opacity-40 hover:bg-slate-50 transition-colors"
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function FiltersPanel({ brands }: { brands: string[] }) {
  return <Filters brands={brands} />;
}

function ProductGridPanel({
  products,
  isLoading,
}: {
  products: Product[];
  isLoading: boolean;
}) {
  return <ProductGrid products={products} isLoading={isLoading} />;
}