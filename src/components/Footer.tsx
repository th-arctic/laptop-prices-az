"use client";

import { useLocale } from "./LocaleProvider";

export default function Footer() {
  const { locale, t } = useLocale();

  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">💻</span>
            <span className="font-semibold text-slate-700">
              {locale === "az" ? "Noutbuk Qiymətləri" : "Laptop Prices"}
            </span>
          </div>
          <p className="text-sm text-slate-500">{t.footer.description}</p>
          <p className="text-xs text-slate-400">© 2026</p>
        </div>
      </div>
    </footer>
  );
}