"use client";

import { useLocale } from "./LocaleProvider";
import Link from "next/link";

export default function Header() {
  const { locale, setLocale, t } = useLocale();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link
            href={locale === "az" ? "/az" : "/en"}
            className="flex items-center gap-3 group"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg">
              💻
            </div>
            <div>
              <span className="font-bold text-slate-900 text-lg leading-tight block">
                {t.nav.title}
              </span>
              <span className="text-xs text-slate-500 leading-tight block">
                Azerbaijan
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-6">
              <Link
                href={locale === "az" ? "/az" : "/en"}
                className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
              >
                {t.nav.allProducts}
              </Link>
            </nav>

            <button
              onClick={() => setLocale(locale === "az" ? "en" : "az")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-all text-sm font-medium text-slate-700"
            >
              <span className="text-base">🌐</span>
              <span>{t.language.switch}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}