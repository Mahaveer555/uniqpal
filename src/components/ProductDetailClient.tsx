"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Sparkles,
  Truck,
  ShieldCheck,
  Ruler,
  X,
  ArrowLeft,
  Check,
} from "lucide-react";
import type { ProductDTO, PurchaseMode } from "@/lib/types";
import { SIZES, formatINR } from "@/lib/format";
import { useCart } from "./CartContext";
import { ProductImage } from "./ProductImage";

interface ProductDetailClientProps {
  product: ProductDTO;
}

const SIZE_GUIDE = [
  { size: "XS", bust: "32\"", waist: "26\"", hip: "35\"" },
  { size: "S", bust: "34\"", waist: "28\"", hip: "37\"" },
  { size: "M", bust: "36\"", waist: "30\"", hip: "39\"" },
  { size: "L", bust: "38\"", waist: "32\"", hip: "41\"" },
  { size: "XL", bust: "40\"", waist: "34\"", hip: "43\"" },
  { size: "XXL", bust: "42\"", waist: "36\"", hip: "45\"" },
];

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [mode, setMode] = useState<PurchaseMode>("BUY");
  const [activeView, setActiveView] = useState<"primary" | "alt">("primary");
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const activeSrc =
    activeView === "alt" && product.altImage ? product.altImage : product.image;
  const activePrice = mode === "RENT" ? product.rentPrice : product.buyPrice;

  const handleAdd = () => {
    addItem(product, selectedSize, mode, 1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 mb-8 text-[11px] tracking-[0.18em] uppercase text-muted">
        <div className="flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-espresso transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/collections?collection=${product.collectionSlug}`}
            className="hover:text-espresso transition-colors"
          >
            {product.collection}
          </Link>
          <span>/</span>
          <span className="text-espresso">{product.sku}</span>
        </div>
        <Link
          href="/collections"
          className="hidden sm:inline-flex items-center gap-1.5 text-espresso hover:text-gold-deep transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Archive
        </Link>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Editorial Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[3/4] w-full max-h-[760px] border border-parchment bg-cream overflow-hidden group">
            <ProductImage
              key={activeSrc}
              src={activeSrc}
              alt={product.title}
              sku={product.sku}
              collection={product.collection}
              color={product.color}
            />
            <div className="absolute top-4 left-4 bg-ivory/95 border border-parchment px-3 py-1 text-[10px] tracking-[0.22em] uppercase text-espresso">
              {product.event} Edit
            </div>
            {product.stock > 0 && product.stock <= 2 && (
              <div className="absolute top-4 right-4 bg-espresso/90 text-gold-light px-3 py-1 text-[10px] tracking-[0.2em] uppercase">
                {product.stock === 1 ? "One-of-One Piece" : `Only ${product.stock} Left`}
              </div>
            )}
          </div>

          {/* Thumbnail switcher */}
          {product.altImage && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: "primary" as const, label: "Lookbook View", src: product.image },
                { key: "alt" as const, label: "Detail View", src: product.altImage },
              ].map((thumb) => {
                const isActive = activeView === thumb.key;
                return (
                  <button
                    key={thumb.key}
                    type="button"
                    onClick={() => setActiveView(thumb.key)}
                    className={`relative aspect-[3/4] border overflow-hidden cursor-pointer transition-all ${
                      isActive
                        ? "border-gold ring-1 ring-gold"
                        : "border-parchment opacity-75 hover:opacity-100"
                    }`}
                  >
                    <ProductImage
                      src={thumb.src}
                      alt={`${product.title} ${thumb.label}`}
                      sku={product.sku}
                      collection={thumb.label}
                      color={product.color}
                      compact
                    />
                    <span className="absolute bottom-0 inset-x-0 bg-espresso/75 text-ivory text-[9px] tracking-[0.18em] uppercase py-1 text-center">
                      {thumb.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Product Info & Purchase Controls */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
          <div className="border-b border-parchment pb-5">
            <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.24em] uppercase text-gold-deep">
              <span>{product.category}</span>
              <span className="text-muted">{product.sku}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-espresso font-light leading-[1.12] mt-2">
              {product.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-4">
              <span className="font-serif text-3xl sm:text-4xl text-espresso tabular-nums">
                {formatINR(activePrice)}
              </span>
              <span className="text-xs tracking-[0.14em] uppercase text-muted">
                {mode === "RENT"
                  ? `3-Day Rental · + ${formatINR(product.deposit)} Refundable Deposit`
                  : "Inclusive of All Taxes · Ready to Own"}
              </span>
            </div>
          </div>

          {/* Buy vs Rent Toggle */}
          <div className="space-y-2.5">
            <label className="text-[10px] tracking-[0.22em] uppercase text-umber block">
              Acquisition Option
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                id="mode-buy-btn"
                onClick={() => setMode("BUY")}
                className={`p-3.5 border text-left transition-all cursor-pointer ${
                  mode === "BUY"
                    ? "border-espresso bg-espresso text-ivory"
                    : "border-parchment bg-cream/40 text-espresso hover:border-gold"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-[0.2em] uppercase font-medium">
                    Buy Forever
                  </span>
                  {mode === "BUY" && <Check className="w-3.5 h-3.5 text-gold-light" />}
                </div>
                <div className="font-serif text-xl mt-1 tabular-nums">
                  {formatINR(product.buyPrice)}
                </div>
              </button>

              <button
                type="button"
                id="mode-rent-btn"
                onClick={() => setMode("RENT")}
                className={`p-3.5 border text-left transition-all cursor-pointer ${
                  mode === "RENT"
                    ? "border-espresso bg-espresso text-ivory"
                    : "border-parchment bg-cream/40 text-espresso hover:border-gold"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-[0.2em] uppercase font-medium">
                    Rent (3 Days)
                  </span>
                  {mode === "RENT" && <Check className="w-3.5 h-3.5 text-gold-light" />}
                </div>
                <div className="font-serif text-xl mt-1 tabular-nums">
                  {formatINR(product.rentPrice)}
                </div>
              </button>
            </div>
          </div>

          {/* Size Selector (XS - XXL) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] tracking-[0.22em] uppercase text-umber">
                Select Size:{" "}
                <strong className="text-espresso font-semibold ml-1">
                  {selectedSize}
                </strong>
              </label>
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-gold-deep hover:text-espresso underline underline-offset-4 cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                Size Guide
              </button>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {SIZES.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    id={`size-${sz}`}
                    onClick={() => setSelectedSize(sz)}
                    className={`h-12 border text-xs tracking-[0.14em] uppercase font-medium transition-all cursor-pointer ${
                      active
                        ? "bg-espresso text-ivory border-espresso shadow-sm"
                        : "bg-ivory text-espresso border-parchment hover:border-gold hover:bg-cream"
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
            {product.isJewellery && (
              <p className="text-[11px] text-muted">
                Necklaces include adjustable braided dori fitting sizes XS–XXL comfortably.
              </p>
            )}
          </div>

          {/* Add to Bag CTA */}
          <div className="pt-2 space-y-3">
            <button
              type="button"
              id="add-to-bag-button"
              onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-3 bg-espresso hover:bg-charcoal text-ivory py-4 text-xs tracking-[0.24em] uppercase font-medium transition-colors border border-espresso cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
              Add to Bag — {formatINR(activePrice)}
            </button>

            <div className="grid grid-cols-3 gap-2 text-center pt-2">
              {[
                { icon: Sparkles, label: "7-Pt Sanitized" },
                { icon: Truck, label: "Insured Shipping" },
                { icon: ShieldCheck, label: "Razorpay & COD" },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.label}
                    className="border border-parchment/80 bg-cream/40 py-2.5 px-1.5 flex flex-col items-center gap-1"
                  >
                    <Icon className="w-4 h-4 text-gold-deep" strokeWidth={1.4} />
                    <span className="text-[9px] tracking-[0.16em] uppercase text-umber">
                      {b.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Description & Craftsmanship Notes */}
          <div className="border-t border-parchment pt-6 space-y-5">
            <div>
              <h2 className="text-[10px] tracking-[0.24em] uppercase text-gold-deep mb-2">
                Atelier Notes
              </h2>
              <p className="text-sm text-umber leading-relaxed">
                {product.description ||
                  "Individually inspected and finished by our Kota bridal atelier for an unforgettable ceremonial silhouette."}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-y-3 gap-x-4 pt-4 border-t border-parchment/70 text-xs">
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-muted">
                  Occasion
                </dt>
                <dd className="text-espresso mt-0.5 font-medium">{product.event}</dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-muted">
                  Colorway
                </dt>
                <dd className="text-espresso mt-0.5 font-medium">{product.color}</dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-muted">
                  Availability
                </dt>
                <dd className="text-emerald-deep mt-0.5 font-medium">
                  {product.status} · Ready to Dispatch
                </dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.18em] uppercase text-muted">
                  Care
                </dt>
                <dd className="text-espresso mt-0.5 font-medium">
                  Specialist Dry Clean Only
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
        >
          <div
            className="absolute inset-0 bg-espresso/60 backdrop-blur-xs"
            onClick={() => setShowSizeGuide(false)}
          />
          <div className="relative bg-ivory border border-gold/50 max-w-lg w-full p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between border-b border-parchment pb-4 mb-5">
              <div>
                <p className="text-[10px] tracking-[0.26em] uppercase text-gold-deep">
                  Tailoring Reference
                </p>
                <h3 className="font-serif text-3xl text-espresso mt-1">
                  Couture Size Guide
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                aria-label="Close size guide"
                className="p-1 text-espresso cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-espresso text-[10px] tracking-[0.2em] uppercase text-muted text-left">
                  <th className="py-2.5">Size</th>
                  <th className="py-2.5">Bust</th>
                  <th className="py-2.5">Waist</th>
                  <th className="py-2.5">Hip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-parchment">
                {SIZE_GUIDE.map((row) => (
                  <tr key={row.size} className="text-espresso">
                    <td className="py-3 font-medium">{row.size}</td>
                    <td className="py-3 tabular-nums">{row.bust}</td>
                    <td className="py-3 tabular-nums">{row.waist}</td>
                    <td className="py-3 tabular-nums">{row.hip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-umber mt-5 leading-relaxed">
              Every UNIQPAL blouse and lehenga includes 2–3 inches of internal seam allowance for effortless custom alterations. Add specific fit notes during checkout.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
