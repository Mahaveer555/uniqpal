import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { COLLECTION_LIST } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections — UNIQPAL Couture Archive",
  description:
    "Browse 116+ handcrafted bridal lehengas, Sangeet outfits, Rajputi poshaks, couture gowns, and Kundan bridal jewellery sets.",
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string; event?: string }>;
}) {
  const sp = await searchParams;
  const initialCollection = sp.collection || "all";
  const initialEvent = sp.event || "all";

  const products = await prisma.product.findMany({
    orderBy: [{ featured: "desc" }, { sku: "asc" }],
  });

  const activeCol = COLLECTION_LIST.find((c) => c.slug === initialCollection);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold-deep mb-2">
          UNIQPAL Archive
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl text-espresso font-light">
          {activeCol ? activeCol.name : "All Couture"}
        </h1>
        <p className="text-sm text-umber mt-3 leading-relaxed">
          Filter across occasions, shades, and heirloom categories. Every creation displays both ownership and 3-day rental pricing.
        </p>
      </div>

      <CatalogBrowser
        products={products.map((p) => ({
          id: p.id,
          sku: p.sku,
          slug: p.slug,
          title: p.title,
          collection: p.collection,
          collectionSlug: p.collectionSlug,
          category: p.category,
          event: p.event,
          color: p.color,
          buyPrice: p.buyPrice,
          rentPrice: p.rentPrice,
          deposit: p.deposit,
          stock: p.stock,
          status: p.status,
          image: p.image,
          altImage: p.altImage,
          description: p.description,
          featured: p.featured,
          preloved: p.preloved,
          isJewellery: p.isJewellery,
        }))}
        initialCollection={initialCollection}
        initialEvent={initialEvent}
        pageSize={16}
      />
    </div>
  );
}
