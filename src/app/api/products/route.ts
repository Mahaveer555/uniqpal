import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const collection = sp.get("collection")?.trim();
    const event = sp.get("event")?.trim();
    const color = sp.get("color")?.trim();
    const q = sp.get("q")?.trim();
    const sort = sp.get("sort")?.trim() || "featured";

    const where: Prisma.ProductWhereInput = {};
    if (collection && collection !== "all") {
      where.collectionSlug = collection;
    }
    if (event && event !== "all") {
      where.event = event;
    }
    if (color && color !== "all") {
      where.color = color;
    }
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
        { color: { contains: q, mode: "insensitive" } },
        { event: { contains: q, mode: "insensitive" } },
      ];
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput[] = [
      { featured: "desc" },
      { sku: "asc" },
    ];
    if (sort === "price-asc") orderBy = [{ buyPrice: "asc" }];
    else if (sort === "price-desc") orderBy = [{ buyPrice: "desc" }];
    else if (sort === "rent-asc") orderBy = [{ rentPrice: "asc" }];
    else if (sort === "newest") orderBy = [{ createdAt: "desc" }];

    const products = await prisma.product.findMany({ where, orderBy });
    return NextResponse.json({ ok: true, count: products.length, products });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to load products" },
      { status: 500 }
    );
  }
}
