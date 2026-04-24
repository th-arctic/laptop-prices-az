import { scrapeWithPuppeteer } from "./puppeteer";
import { ScrapedProduct, ScrapeResult } from "./types";
import { extractBrand, normalizeModel, parseSpecs, validateSpecs } from "../normalize";

export async function scrapeKontakt(): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let itemsFlagged = 0;

  try {
    const html = await scrapeWithPuppeteer("https://kontakt.az/notbuklar/");

    const productRegex =
      /href="(\/product\/[^"]+)">\s*<img[^>]+src="([^"]+)"|<img[^>]+alt="([^"]+)"[^>]*>.*?([\d\s,.]+)\s*[₼₽$]/gs;
    const namePriceRegex =
      /<a[^>]+href="(\/product\/[^"]+)"[^>]*>.*?alt="([^"]+)".*?([\d\s,.]+\d)\s*[₼₽$]/gs;

    const cardRegex =
      /href="(\/product\/[^"]+)"[^>]*>.*?alt="([^"]+)".*?([\d,.]+)\s*₼/gs;

    const cards: ScrapedProduct[] = [];
    let match;
    const altRegex =
      /alt="([^"]+)".*?([\d\s,.]+)\s*₼/s;

    const lines = html.split(/\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (
        line.includes("/product/") &&
        line.includes("₼") &&
        !line.includes("class=\"prev\"") &&
        !line.includes("arrow")
      ) {
        const nameMatch = line.match(/alt="([^"]+)"/);
        const priceMatch = line.match(/([\d\s,.]+)\s*₼/);
        const urlMatch = line.match(/href="(\/product\/[^"]+)/);

        if (nameMatch && priceMatch && urlMatch) {
          const priceStr = priceMatch[1].replace(/\s/g, "").replace(",", ".");
          const price = parseFloat(priceStr);
          if (!isNaN(price) && price > 50) {
            const url = "https://kontakt.az" + urlMatch[1];
            const imageMatch = line.match(/src="(\/media\/[^"]+)/);
            const imageUrl = imageMatch
              ? "https://kontakt.az" + imageMatch[1]
              : undefined;

            const oldPriceMatch = line.match(/([\d,.]+)\s*₼\s*<span/);
            const priceOld = oldPriceMatch
              ? parseFloat(oldPriceMatch[1].replace(",", "."))
              : undefined;

            cards.push({
              rawName: nameMatch[1].trim(),
              price,
              priceOld,
              url,
              imageUrl,
              specsText: nameMatch[1],
            });
          }
        }
      }
    }

    const seen = new Set<string>();
    for (const p of cards) {
      const key = p.rawName + p.price;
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
      store: "kontakt",
      status: products.length > 0 ? "success" : "failed",
      itemsFound: cards.length,
      itemsFlagged,
      products,
    };
  } catch (err) {
    return {
      store: "kontakt",
      status: "failed",
      itemsFound: 0,
      itemsFlagged,
      error: String(err),
      products: [],
    };
  }
}