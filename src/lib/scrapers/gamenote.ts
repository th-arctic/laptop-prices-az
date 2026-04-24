import { scrapeWithPuppeteer } from "./puppeteer";
import { ScrapedProduct, ScrapeResult } from "./types";
import { parseSpecs, validateSpecs } from "../normalize";

export async function scrapeGamenote(): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let itemsFlagged = 0;

  try {
    const html = await scrapeWithPuppeteer("https://gamenotebaku.az/noutbuklar/");

    const lines = html.split(/\n/);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (
        line.includes("product") &&
        line.includes("₼") &&
        !line.includes("sifariş") &&
        line.length > 100
      ) {
        const nameMatch =
          line.match(/title="([^"]+)"/) ||
          line.match(/alt="([^"]+)"/) ||
          line.match(/<h[234][^>]*>([^<]+)<\/h[234]>/);

        const priceMatch = line.match(/([\d,.]+)\s*₼/);

        if (nameMatch && priceMatch) {
          const priceStr = priceMatch[1].replace(/\s/g, "").replace(",", ".");
          const price = parseFloat(priceStr);
          if (!isNaN(price) && price > 50) {
            const urlMatch = line.match(/href="([^"]+)"/);
            const imgMatch = line.match(/src="([^"]+\.(jpg|png|webp|jpeg))[^"]*"/i);

            const specsText = nameMatch[1];
            const specs = parseSpecs(specsText);
            if (!validateSpecs(specs)) {
              itemsFlagged++;
              continue;
            }

            products.push({
              rawName: nameMatch[1].trim(),
              price,
              url: urlMatch ? "https://gamenotebaku.az" + urlMatch[1] : "",
              imageUrl: imgMatch ? imgMatch[1].replace(/&amp;/g, "&") : undefined,
              specsText,
            });
          }
        }
      }
    }

    return {
      store: "gamenote",
      status: products.length > 0 ? "success" : "failed",
      itemsFound: products.length + itemsFlagged,
      itemsFlagged,
      products,
    };
  } catch (err) {
    return {
      store: "gamenote",
      status: "failed",
      itemsFound: 0,
      itemsFlagged,
      error: String(err),
      products: [],
    };
  }
}