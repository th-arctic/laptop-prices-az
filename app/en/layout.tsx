import { LocaleProvider } from "@/components/LocaleProvider";
import { Suspense } from "react";
import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import ProductPageContent from "@/components/ProductPageContent";
import Footer from "@/components/Footer";

function SearchFallback() {
  return (
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl animate-pulse h-[50px]" />
    </div>
  );
}

export default function EnLayout() {
  return (
    <LocaleProvider locale="en">
      <Header />
      <Suspense fallback={<SearchFallback />}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <SearchBar />
        </div>
      </Suspense>
      <Suspense
        fallback={
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/3] bg-slate-100" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                    <div className="h-4 bg-slate-100 rounded w-5/6" />
                    <div className="h-6 bg-slate-100 rounded w-2/5" />
                  </div>
                </div>
              ))}
            </div>
          </main>
        }
      >
        <ProductPageContent />
      </Suspense>
      <Footer />
    </LocaleProvider>
  );
}