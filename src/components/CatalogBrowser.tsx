"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { COLLECTION_LIST } from "@/lib/format";
import { ProductCard } from "./ProductCard";

interface CatalogBrowserProps {
  products: ProductDTO[];
  initialCollection?: string;
  initialEvent?: string;
  compact?: boolean;
  pageSize?: number;
}

export function CatalogBrowser({
  products,
  initialCollection = "all",
  initialEvent = "all",
  compact = false,
  pageSize = 12,
}: CatalogBrowserProps) {
  const [collection, setCollection] = useState(initialCollection);
  const [event, setEvent] = useState(initialEvent);
  const [color, setColor] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const availableEvents = useMemo(() => {
    const s = new Set(products.map((p) => p.event).filter(Boolean));
    return ["all", ...Array.from(s).sort()];
  }, [products]);

  const availableColors = useMemo(() => {
    const s = new Set(products.map((p) => p.color).filter(Boolean));
    return ["all", ...Array.from(s).sort()];
  }, [products]);

  const collectionCounts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) {
      map[p.collectionSlug] = (map[p.collectionSlug] || 0) + 1;
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (collection !== "all" && p.collectionSlug !== collection) return false;
      if (event !== "all" && p.event !== event) return false;
      if (color !== "all" && p.color !== color) return false;
      if (q) {
        const hay = `${p.title} ${p.sku} ${p.category} ${p.collection} ${p.color} ${p.event}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.buyPrice - b.buyPrice);
    else if (sort === "price-desc") sorted.sort((a, b) => b.buyPrice - a.buyPrice);
    else if (sort === "rent-asc") sorted.sort((a, b) => a.rentPrice - b.rentPrice);
    else {
      sorted.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.sku.localeCompare(b.sku);
      });
    }
    return sorted;
  }, [products, collection, event, color, query, sort]);

  const shown = filtered.slice(0, visibleCount);
  const hasFilters =
    collection !== "all" || event !== "all" || color !== "all" || query.trim() !== "";

  const resetFilters = () => {
    setCollection("all");
    setEvent("all");
    setColor("all");
    setQuery("");
    setSort("featured");
    setVisibleCount(pageSize);
  };

  return (
    <div className="space-y-8">
      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 border-b border-parchment pb-6">
        {COLLECTION_LIST.filter((c) => (collectionCounts[c.slug] || 0) > 0).map(
          (cat) => {
            const active = collection === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setCollection(cat.slug);
                  setVisibleCount(pageSize);
                }}
                className={`px-4 py-2 text-[11px] tracking-[0.16em] uppercase border transition-all cursor-pointer ${
                  active
                    ? "bg-espresso text-ivory border-espresso"
                    : "bg-transparent text-umber border-parchment hover:border-gold hover:text-espresso"
                }`}
              >
                {cat.name}
                <span
                  className={`ml-1.5 text-[10px] tabular-nums ${
                    active ? "text-gold-light" : "text-muted"
                  }`}
                >
                  {collectionCounts[cat.slug] || 0}
                </span>
              </button>
            );
          }
        )}
      </div>

      {/* Controls Bar */}
      {!compact && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-cream/60 border border-parchment px-4 sm:px-6 py-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.6}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(pageSize);
              }}
              placeholder="Search by silhouette, SKU, color, or occasion..."
              aria-label="Search products"
              className="w-full bg-ivory border border-parchment pl-10 pr-4 py-2.5 text-sm text-espresso placeholder:text-muted/80 focus:border-gold outline-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase text-muted mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gold-deep" />
              Refine
            </div>

            <select
              value={event}
              onChange={(e) => {
                setEvent(e.target.value);
                setVisibleCount(pageSize);
              }}
              aria-label="Filter by occasion"
              className="bg-ivory border border-parchment px-3 py-2 text-xs text-espresso focus:border-gold outline-none cursor-pointer"
            >
              {availableEvents.map((ev) => (
                <option key={ev} value={ev}>
                  {ev === "all" ? "All Occasions" : ev}
                </option>
              ))}
            </select>

            <select
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                setVisibleCount(pageSize);
              }}
              aria-label="Filter by shade"
              className="bg-ivory border border-parchment px-3 py-2 text-xs text-espresso focus:border-gold outline-none cursor-pointer"
            >
              {availableColors.map((col) => (
                <option key={col} value={col}>
                  {col === "all" ? "All Shades" : col}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="bg-ivory border border-parchment px-3 py-2 text-xs text-espresso focus:border-gold outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Buy Price: Low to High</option>
              <option value="price-desc">Buy Price: High to Low</option>
              <option value="rent-asc">Rent Price: Low to High</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[11px] tracking-[0.14em] uppercase text-sindoor hover:text-espresso px-2 py-1.5 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-muted">
        <span>
          Showing <strong className="text-espresso font-medium tabular-nums">{shown.length}</strong> of{" "}
          <strong className="text-espresso font-medium tabular-nums">{filtered.length}</strong> Pieces
        </span>
        {hasFilters && compact && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-gold-deep hover:text-espresso transition-colors cursor-pointer"
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Product Grid */}
      {shown.length === 0 ? (
        <div className="border border-parchment bg-cream/40 py-20 px-6 text-center">
          <p className="font-serif text-3xl text-espresso mb-2">
            No matching pieces found
          </p>
          <p className="text-sm text-umber mb-6">
            Try clearing one of your filters or exploring a different collection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="bg-espresso text-ivory px-6 py-3 text-[11px] tracking-[0.2em] uppercase hover:bg-charcoal transition-colors cursor-pointer"
          >
            View All {products.length} Pieces
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
          {shown.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Load More */}
      {visibleCount < filtered.length && (
        <div className="pt-8 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((v) => v + pageSize)}
            className="inline-flex items-center gap-3 border border-espresso bg-transparent hover:bg-espresso text-espresso hover:text-ivory px-10 py-3.5 text-[11px] tracking-[0.22em] uppercase transition-colors cursor-pointer"
          >
            Load More Creations
            <span className="text-gold tabular-nums">
              ({filtered.length - visibleCount} remaining)
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
