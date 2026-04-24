import { scrapeWithPuppeteer } from "./puppeteer";
import { ScrapedProduct, ScrapeResult } from "./types";
import { parseSpecs, validateSpecs } from "../normalize";

export async function scrapeIrshad(): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let itemsFlagged = 0;

  try {
    const html = await scrapeWithPuppeteer(
      "https://irshad.az/catalog/noutbuklar/"
    );

    const cards: ScrapedProduct[] = [];
    const lines = html.split(/\n/);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (
        (line.includes("product-card") || line.includes("product-item") || line.includes("noutbuk")) &&
        line.includes("₼") &&
        line.length > 100
      ) {
        const nameMatch = line.match(/title="([^"]+)"/) || line.match(/alt="([^"]+)"/);
        const priceMatch = line.match(/([\d,.]+)\s*₼/);
        const urlMatch = line.match(/href="(\/[^"]*product[^"]+|\/[^"]*[Nn]outbuk[^"]+[^"]+)"/);

        if (nameMatch && priceMatch) {
          const priceStr = priceMatch[1].replace(/\s/g, "").replace(",", ".");
          const price = parseFloat(priceStr);
          if (!isNaN(price) && price > 50) {
            const rawName = nameMatch[1].trim();
            const priceOldMatch = line.match(/([\d,.]+)\s*₼\s*</);
            const priceOld = priceOldMatch
              ? parseFloat(priceOldMatch[1].replace(",", "."))
              : undefined;

            const imgMatch = line.match(/src="(\/[^"]+\.(jpg|png|webp|jpeg))[^"]*"/i);
            const imageUrl = imgMatch
              ? "https://irshad.az" + imgMatch[1].replace(/&amp;/g, "&")
              : undefined;

            const url = urlMatch
              ? "https://irshad.az" + urlMatch[1]
              : "";

            cards.push({
              rawName,
              price,
              priceOld,
              url,
              imageUrl,
              specsText: rawName,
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
      store: "irshad",
      status: products.length > 0 ? "success" : "partial",
      itemsFound: cards.length,
      itemsFlagged,
      products,
    };
  } catch (err) {
    return {
      store: "irshad",
      status: "failed",
      itemsFound: 0,
      itemsFlagged,
      error: String(err),
      products: [],
    };
  }
}