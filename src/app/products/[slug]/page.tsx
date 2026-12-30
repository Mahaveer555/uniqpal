import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug }, { sku: slug.toUpperCase() }] },
  });
  if (!product) return { title: "Piece Not Found — UNIQPAL" };
  return {
    title: `${product.title} (${product.sku}) — UNIQPAL Couture`,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findFirst({
    where: { OR: [{ slug }, { sku: slug.toUpperCase() }] },
  });

  if (!product) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      collectionSlug: product.collectionSlug,
      id: { not: product.id },
    },
    take: 4,
    orderBy: [{ featured: "desc" }, { sku: "asc" }],
  });

  return (
    <div className="bg-ivory">
      <ProductDetailClient
        product={{
          id: product.id,
          sku: product.sku,
          slug: product.slug,
          title: product.title,
          collection: product.collection,
          collectionSlug: product.collectionSlug,
          category: product.category,
          event: product.event,
          color: product.color,
          buyPrice: product.buyPrice,
          rentPrice: product.rentPrice,
          deposit: product.deposit,
          stock: product.stock,
          status: product.status,
          image: product.image,
          altImage: product.altImage,
          description: product.description,
          featured: product.featured,
          preloved: product.preloved,
          isJewellery: product.isJewellery,
        }}
      />

      {related.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 border-t border-parchment mt-8">
          <div className="text-center mb-10">
            <p className="text-[11px] tracking-[0.28em] uppercase text-gold-deep mb-2">
              Complete the Trousseau
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-espresso font-light">
              More from {product.collection}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={{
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
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
