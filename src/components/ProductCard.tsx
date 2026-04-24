"use client";

import { useLocale } from "./LocaleProvider";

interface ProductCardProps {
  product: {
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
  };
}

const STORE_COLORS: Record<string, string> = {
  kontakt: "bg-emerald-100 text-emerald-700",
  bakuelectronics: "bg-blue-100 text-blue-700",
  irshad: "bg-amber-100 text-amber-700",
  notebooks: "bg-purple-100 text-purple-700",
  gamenote: "bg-red-100 text-red-700",
  deltastore: "bg-cyan-100 text-cyan-700",
};

function formatPrice(price: number): string {
  return price.toLocaleString("az-AZ", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export default function ProductCard({ product }: ProductCardProps) {
  const { t } = useLocale();
  const storeColor = STORE_COLORS[product.store.slug] || "bg-slate-100 text-slate-700";

  return (
    <article className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-blue-200 transition-all duration-300">
      <a
        href={product.url}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <div className="aspect-[4/3] bg-slate-50 relative overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.rawName}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-5xl opacity-30">💻</span>
            </div>
          )}
          <div className="absolute top-2 right-2">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${storeColor}`}>
              {product.store.name}
            </span>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
              {product.brand}
            </span>
          </div>

          <h3 className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug mb-3 min-h-[2.5rem]">
            {product.rawName}
          </h3>

          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-blue-600">
              {formatPrice(product.price)} ₼
            </span>
            {product.priceOld && product.priceOld > product.price && (
              <span className="text-sm text-slate-400 line-through">
                {formatPrice(product.priceOld)} ₼
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {t.product.inStock}
            </span>

            <span className="text-xs text-blue-600 font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
              {t.product.viewStore}
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </span>
          </div>
        </div>
      </a>
    </article>
  );
}