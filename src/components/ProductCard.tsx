import React from "react";
import Link from "next/link";
import type { ProductDTO } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { ProductImage } from "./ProductImage";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col h-full bg-ivory transition-colors"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden border border-parchment group-hover:border-gold transition-colors duration-300 bg-cream">
        <ProductImage
          src={product.image}
          altSrc={product.altImage}
          alt={product.title}
          sku={product.sku}
          collection={product.collection}
          color={product.color}
        />

        {/* Minimal corner event badge */}
        <div className="absolute top-3 left-3 bg-ivory/92 backdrop-blur-xs border border-parchment px-2.5 py-1 text-[9px] tracking-[0.2em] uppercase text-espresso">
          {product.event}
        </div>

        {/* Subtle bottom quick view bar on hover */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-espresso/92 text-ivory text-[10px] tracking-[0.22em] uppercase py-3 text-center">
          Select Size &amp; View Details
        </div>
      </div>

      <div className="pt-3.5 pb-1 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.18em] uppercase text-gold-deep">
          <span className="truncate">{product.collection}</span>
          <span className="text-muted shrink-0">{product.sku}</span>
        </div>

        <h3 className="font-serif text-[19px] leading-snug text-espresso mt-1 group-hover:text-gold-deep transition-colors line-clamp-2">
          {product.title}
        </h3>

        <div className="mt-auto pt-2.5 flex items-baseline justify-between gap-2 border-t border-parchment/60">
          <span className="text-sm font-medium text-espresso tabular-nums">
            {formatINR(product.buyPrice)}
          </span>
          <span className="text-[11px] text-muted tabular-nums">
            Rent {formatINR(product.rentPrice)}
          </span>
        </div>
      </div>
    </Link>
  );
}
