export interface ScrapedProduct {
  rawName: string;
  price: number;
  priceOld?: number;
  url: string;
  imageUrl?: string;
  specsText: string;
}

export interface ScrapeResult {
  store: string;
  status: "success" | "partial" | "failed";
  itemsFound: number;
  itemsFlagged: number;
  error?: string;
  products: ScrapedProduct[];
}

export interface StoreConfig {
  slug: string;
  name: string;
  website: string;
  logoUrl: string;
  laptopUrl: string;
}

export const STORE_CONFIGS: StoreConfig[] = [
  {
    slug: "kontakt",
    name: "Kontakt",
    website: "https://kontakt.az",
    logoUrl: "",
    laptopUrl: "https://kontakt.az/notbuklar/",
  },
  {
    slug: "bakuelectronics",
    name: "Baku Electronics",
    website: "https://bakuelectronics.az",
    logoUrl: "",
    laptopUrl: "https://bakuelectronics.az/search/?q=notbuk",
  },
  {
    slug: "irshad",
    name: "İrşad",
    website: "https://irshad.az",
    logoUrl: "",
    laptopUrl: "https://irshad.az/catalog/noutbuklar/",
  },
  {
    slug: "notebooks",
    name: "Notebooks.az",
    website: "https://notebooks.az",
    logoUrl: "",
    laptopUrl: "https://notebooks.az/noutbuklar/",
  },
  {
    slug: "gamenote",
    name: "GameNote",
    website: "https://gamenotebaku.az",
    logoUrl: "",
    laptopUrl: "https://gamenotebaku.az/noutbuklar/",
  },
  {
    slug: "deltastore",
    name: "Delta Store",
    website: "https://deltastore.az",
    logoUrl: "",
    laptopUrl: "https://deltastore.az/noutbuklar/",
  },
];