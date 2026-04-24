import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          error: "DATABASE_URL not configured",
          message: "Database connection not found. Please set up Vercel Postgres and add the DATABASE_URL environment variable.",
          setupUrl: "https://vercel.com/docs/storage/vercel-postgres",
          products: [],
          pagination: { page: 1, limit: 24, total: 0, totalPages: 0 },
          brands: [],
        },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const brand = searchParams.get("brand") || "";
    const minPrice = parseFloat(searchParams.get("minPrice") || "0");
    const maxPrice = parseFloat(searchParams.get("maxPrice") || "999999");
    const sort = searchParams.get("sort") || "cheapest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "24");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { rawName: { contains: search, mode: "insensitive" } },
        { normalizedModel: { contains: search, mode: "insensitive" } },
        { brand: { contains: search, mode: "insensitive" } },
      ];
    }

    if (brand) {
      where.brand = brand;
    }

    where.price = {
      gte: minPrice,
      lte: maxPrice,
    };

    const orderBy: Record<string, string> = {};
    switch (sort) {
      case "cheapest":
        orderBy.price = "asc";
        break;
      case "expensive":
        orderBy.price = "desc";
        break;
      case "newest":
        orderBy.scrapedAt = "desc";
        break;
      case "alphabetical":
        orderBy.rawName = "asc";
        break;
      default:
        orderBy.price = "asc";
    }

    const [products, total, brands] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          store: {
            select: { name: true, slug: true, website: true },
          },
        },
      }),
      prisma.product.count({ where }),
      prisma.product.findMany({
        where: {},
        select: { brand: true },
        distinct: ["brand"],
      }),
    ]);

    const brandList = brands.map((b) => b.brand).filter(Boolean).sort();

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      brands: brandList,
    });
} catch (error) {
    console.error("Products API error:", error);
    const message = error instanceof Error ? error.message : String(error);
    if (
      message.includes("connection") ||
      message.includes("connect") ||
      message.includes("timeout") ||
      message.includes("prisma") ||
      message.includes("DATABASE")
    ) {
      return NextResponse.json(
        {
          error: "Database connection failed",
          message: "Could not connect to database. Please verify DATABASE_URL is set and the database is running.",
          products: [],
          pagination: { page: 1, limit: 24, total: 0, totalPages: 0 },
          brands: [],
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
}