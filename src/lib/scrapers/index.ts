import { ScrapeResult } from "./types";

export async function scrapeAll(): Promise<ScrapeResult[]> {
  const results: ScrapeResult[] = [];

  try {
    const { scrapeKontakt } = await import("./kontakt");
    results.push(await scrapeKontakt());
  } catch (e) {
    results.push({ store: "kontakt", status: "failed", itemsFound: 0, itemsFlagged: 0, error: String(e), products: [] });
  }

  try {
    const { scrapeBakuelectronics } = await import("./bakuelectronics");
    results.push(await scrapeBakuelectronics());
  } catch (e) {
    results.push({ store: "bakuelectronics", status: "failed", itemsFound: 0, itemsFlagged: 0, error: String(e), products: [] });
  }

  try {
    const { scrapeIrshad } = await import("./irshad");
    results.push(await scrapeIrshad());
  } catch (e) {
    results.push({ store: "irshad", status: "failed", itemsFound: 0, itemsFlagged: 0, error: String(e), products: [] });
  }

  try {
    const { scrapeNotebooks } = await import("./notebooks");
    results.push(await scrapeNotebooks());
  } catch (e) {
    results.push({ store: "notebooks", status: "failed", itemsFound: 0, itemsFlagged: 0, error: String(e), products: [] });
  }

  try {
    const { scrapeGamenote } = await import("./gamenote");
    results.push(await scrapeGamenote());
  } catch (e) {
    results.push({ store: "gamenote", status: "failed", itemsFound: 0, itemsFlagged: 0, error: String(e), products: [] });
  }

  try {
    const { scrapeDeltastore } = await import("./deltastore");
    results.push(await scrapeDeltastore());
  } catch (e) {
    results.push({ store: "deltastore", status: "failed", itemsFound: 0, itemsFlagged: 0, error: String(e), products: [] });
  }

  return results;
}

export async function scrapeStore(slug: string): Promise<ScrapeResult> {
  switch (slug) {
    case "kontakt": {
      const { scrapeKontakt } = await import("./kontakt");
      return scrapeKontakt();
    }
    case "bakuelectronics": {
      const { scrapeBakuelectronics } = await import("./bakuelectronics");
      return scrapeBakuelectronics();
    }
    case "irshad": {
      const { scrapeIrshad } = await import("./irshad");
      return scrapeIrshad();
    }
    case "notebooks": {
      const { scrapeNotebooks } = await import("./notebooks");
      return scrapeNotebooks();
    }
    case "gamenote": {
      const { scrapeGamenote } = await import("./gamenote");
      return scrapeGamenote();
    }
    case "deltastore": {
      const { scrapeDeltastore } = await import("./deltastore");
      return scrapeDeltastore();
    }
    default:
      return { store: slug, status: "failed", itemsFound: 0, itemsFlagged: 0, error: "Unknown store", products: [] };
  }
}