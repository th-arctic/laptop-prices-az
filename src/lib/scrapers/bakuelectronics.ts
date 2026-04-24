import { scrapeWithFetch } from "./fetch";
import { ScrapedProduct, ScrapeResult } from "./types";
import { parseSpecs, validateSpecs } from "../normalize";

function extractPrice(text: string): number {
  const match = text.match(/([\d\s,.]+)\s*(₼|AZN|₽|\$)/);
  if (!match) return 0;
  const val = parseFloat(match[1].replace(/\s/g, "").replace(",", "."));
  return isNaN(val) ? 0 : val;
}

function cleanName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

export async function scrapeBakuelectronics(): Promise<ScrapeResult> {
  const products: ScrapedProduct[] = [];
  let itemsFlagged = 0;

  try {
    const html = await scrapeWithFetch(
      "https://bakuelectronics.az/search/?q=notbuk"
    );

    const productBlocks = html.match(
      /<div[^>]*class="[^"]*product[^"]*"[^>]*>[\s\S]*?<\/div>\s*<\/div>/gi
    ) || [];

    for (const block of productBlocks) {
      const nameMatch = block.match(/title="([^"]+)"/);
      const priceMatch = block.match(/([\d\s,.]+)\s*₼/);
      const urlMatch = block.match(/href="([^"]+product[^"]+)"/);
      const imgMatch = block.match(/src="([^"]+\.(jpg|png|webp|jpeg))[^"]*"/i);

      if (nameMatch && priceMatch) {
        const price = extractPrice(priceMatch[0]);
        if (price < 50) continue;

        const url = urlMatch
          ? "https://bakuelectronics.az" + urlMatch[1]
          : "";
        const imageUrl = imgMatch
          ? imgMatch[1].replace(/&amp;/g, "&")
          : undefined;

        const specsText = nameMatch[1] + " " + (priceMatch[0] || "");
        const specs = parseSpecs(specsText);
        if (!validateSpecs(specs)) {
          itemsFlagged++;
          continue;
        }

        products.push({
          rawName: cleanName(nameMatch[1]),
          price,
          url,
          imageUrl,
          specsText,
        });
      }
    }

    return {
      store: "bakuelectronics",
      status: products.length > 0 ? "success" : "failed",
      itemsFound: productBlocks.length,
      itemsFlagged,
      products,
    };
  } catch (err) {
    return {
      store: "bakuelectronics",
      status: "failed",
      itemsFound: 0,
      itemsFlagged,
      error: String(err),
      products: [],
    };
  }
}