import { scrapeWithPuppeteer } from "./puppeteer";
import { ScrapedProduct, ScrapeResult } from "./types";
import { parseSpecs, validateSpecs } from "../normalize";

export async function scrapeNotebooks(): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let itemsFlagged = 0;

  try {
    const html = await scrapeWithPuppeteer("https://notebooks.az/noutbuklar/");

    const lines = html.split(/\n/);
    const cards: ScrapedProduct[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (
        line.includes("product") &&
        line.includes("₼") &&
        !line.includes("səbət") &&
        !line.includes("arrow") &&
        line.length > 100
      ) {
        const nameMatch =
          line.match(/title="([^"]+)"/) ||
          line.match(/alt="([^"]+)"/) ||
          line.match(/<h[123][^>]*>([^<]+)<\/h[123]>/);

        const priceMatch = line.match(/([\d,.]+)\s*₼/);

        if (nameMatch && priceMatch) {
          const priceStr = priceMatch[1].replace(/\s/g, "").replace(",", ".");
          const price = parseFloat(priceStr);
          if (!isNaN(price) && price > 50) {
            const urlMatch = line.match(/href="([^"]+)"/);
            const imgMatch = line.match(/src="([^"]+\.(jpg|png|webp|jpeg))[^"]*"/i);

            cards.push({
              rawName: nameMatch[1].trim(),
              price,
              url: urlMatch ? "https://notebooks.az" + urlMatch[1] : "",
              imageUrl: imgMatch ? imgMatch[1].replace(/&amp;/g, "&") : undefined,
              specsText: nameMatch[1],
            });
          }
        }
      }
    }

    const seen = new Set<string>();
    for (const p of cards) {
      const key = p.rawName + "|" + p.price;
      if (!seen.has(key)) {
        seen.add(key);
        const specs = parseSpecs(p.specsText);
        if (!validateSpecs(specs)) {
          itemsFlagged++;
          continue;
        }
        products.push(p);
      }
    }

    return {
      store: "notebooks",
      status: products.length > 0 ? "success" : "failed",
      itemsFound: cards.length,
      itemsFlagged,
      products,
    };
  } catch (err) {
    return {
      store: "notebooks",
      status: "failed",
      itemsFound: 0,
      itemsFlagged,
      error: String(err),
      products: [],
    };
  }
}