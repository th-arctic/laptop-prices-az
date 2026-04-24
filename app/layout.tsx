import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Noutbuk Qiymətləri | Laptop Price Finder Azerbaijan",
  description: "Azərbaycanda ən yaxşı noutbuk qiymətlərini müqayisə edin. Kontakt, Baku Electronics, İrşad və digər mağazalardan ən ucuz qiymətləri tapın.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="az">
      <body className="min-h-screen flex flex-col antialiased">
        {children}
      </body>
    </html>
  );
}