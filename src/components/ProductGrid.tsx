"use client";

import { useLocale } from "./LocaleProvider";
import ProductCard from "./ProductCard";

interface Product {
  id: string;
  rawName: string;
  price: number;
  priceOld: number | null;
  imageUrl: string | null;
  url: string;
  brand: string;
  store: {
    name: string;
    slug: string;
    website: string;
  };
}

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
}

function ProductSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-slate-100" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-slate-100 rounded w-1/3" />
        <div className="h-4 bg-slate-100 rounded w-5/6" />
        <div className="h-4 bg-slate-100 rounded w-4/6" />
        <div className="h-6 bg-slate-100 rounded w-2/5" />
      </div>
    </div>
  );
}

export default function ProductGrid({ products, isLoading }: ProductGridProps) {
  const { t } = useLocale();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="text-6xl mb-4 opacity-30">🔍</span>
        <h3 className="text-lg font-semibold text-slate-600">{t.search.noResults}</h3>
        <p className="text-sm text-slate-400 mt-1">
          {t.search.noResults}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {products.map((product) => (
        <div key={product.id} className="animate-fade-in">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}