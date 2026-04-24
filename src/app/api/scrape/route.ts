import { NextRequest, NextResponse } from "next/server";
import { scrapeStore, scrapeAll } from "@/lib/scrapers";
import { extractBrand, normalizeModel } from "@/lib/normalize";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const storeSlug = body.store as string | undefined;

    let results;
    if (storeSlug) {
      const result = await scrapeStore(storeSlug);
      results = [result];
    } else {
      results = await scrapeAll();
    }

    const logs = [];

    for (const result of results) {
      const store = await prisma.store.upsert({
        where: { slug: result.store },
        update: {},
        create: {
          slug: result.store,
          name: result.store
            .replace(/([A-Z])/g, " $1")
            .replace(/^./, (s) => s.toUpperCase()),
          website: `https://${result.store}.az`,
        },
      });

      const logEntry = await prisma.scrapeLog.create({
        data: {
          storeId: store.id,
          storeSlug: result.store,
          status: result.status,
          message: result.error,
          itemsFound: result.itemsFound,
          itemsFlagged: result.itemsFlagged,
          finishedAt: new Date(),
        },
      });
      logs.push(logEntry);

      if (result.products.length > 0) {
        const upserts = result.products.map((p) => ({
          where: {
            storeId_rawName: {
              storeId: store.id,
              rawName: p.rawName,
            },
          },
          update: {
            price: p.price,
            priceOld: p.priceOld,
            url: p.url,
            imageUrl: p.imageUrl,
            scrapedAt: new Date(),
          },
          create: {
            storeId: store.id,
            rawName: p.rawName,
            normalizedModel: normalizeModel(p.rawName),
            brand: extractBrand(p.rawName),
            price: p.price,
            priceOld: p.priceOld,
            url: p.url,
            imageUrl: p.imageUrl,
            specs: p.specsText,
            inStock: true,
          },
        }));

        for (const upsert of upserts) {
          try {
            const existing = await prisma.product.findFirst({
              where: {
                storeId: store.id,
                rawName: (upsert.create as { rawName: string }).rawName,
              },
            });

            if (existing) {
              await prisma.product.update({
                where: { id: existing.id },
                data: {
                  price: (upsert.create as { price: number }).price,
                  priceOld: (upsert.create as { priceOld?: number }).priceOld,
                  url: (upsert.create as { url: string }).url,
                  imageUrl: (upsert.create as { imageUrl?: string }).imageUrl,
                  scrapedAt: new Date(),
                },
              });
            } else {
              await prisma.product.create({
                data: upsert.create as never,
              });
            }
          } catch (e) {
            console.error("Upsert error:", e);
          }
        }

        await prisma.scrapeLog.update({
          where: { id: logEntry.id },
          data: {
            status: "success",
            message: `Upserted ${result.products.length} products`,
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      results,
      logs,
    });
  } catch (error) {
    console.error("Scrape API error:", error);
    return NextResponse.json(
      { error: "Scrape failed", details: String(error) },
      { status: 500 }
    );
  }
}