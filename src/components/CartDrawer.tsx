"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "./CartContext";
import { ProductImage } from "./ProductImage";
import { formatINR, getFreeShippingThreshold } from "@/lib/format";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    depositTotal,
    shippingFee,
    totalAmount,
    itemCount,
  } = useCart();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    if (isOpen) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const threshold = getFreeShippingThreshold();
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-espresso/55 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-md h-full bg-ivory border-l border-parchment flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-parchment bg-cream/60">
          <div>
            <h2 className="font-serif text-2xl tracking-[0.06em] text-espresso">
              Your Couture Bag
            </h2>
            <p className="text-[11px] tracking-[0.18em] uppercase text-muted mt-0.5">
              {itemCount} {itemCount === 1 ? "Piece" : "Pieces"} Selected
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="p-2 text-espresso hover:text-gold-deep transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-sand/50 border-b border-parchment">
            <p className="text-[11px] tracking-[0.12em] uppercase text-umber mb-2">
              {remaining === 0
                ? "Unlocked: Complimentary Insured Delivery"
                : `Add ${formatINR(remaining)} more for free insured delivery`}
            </p>
            <div className="h-1 w-full bg-parchment overflow-hidden">
              <div
                className="h-full bg-gold transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 border border-gold/40 flex items-center justify-center mb-5 bg-cream/60">
                <ShoppingBag className="w-6 h-6 text-gold-deep" strokeWidth={1.3} />
              </div>
              <p className="font-serif text-2xl text-espresso mb-2">
                Your bag is awaiting its first piece
              </p>
              <p className="text-sm text-umber max-w-xs mb-6 leading-relaxed">
                Explore handcrafted bridal lehengas, Rajputi poshaks, and Kundan jewellery from our Kota atelier.
              </p>
              <Link
                href="/collections"
                onClick={closeCart}
                className="inline-flex items-center gap-2 bg-espresso text-ivory px-6 py-3 text-[11px] tracking-[0.2em] uppercase hover:bg-charcoal transition-colors"
              >
                Explore Couture
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-5 border-b border-parchment/80 last:border-b-0"
              >
                <Link
                  href={`/products/${item.slug}`}
                  onClick={closeCart}
                  className="w-22 h-28 shrink-0 border border-parchment overflow-hidden block group"
                >
                  <ProductImage
                    src={item.image}
                    alt={item.title}
                    sku={item.sku}
                    collection={item.collection}
                    compact
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeCart}
                      className="font-serif text-[17px] leading-snug text-espresso hover:text-gold-deep transition-colors line-clamp-2"
                    >
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.title}`}
                      className="text-muted hover:text-sindoor transition-colors p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10px] tracking-[0.16em] uppercase text-umber">
                    <span className="border border-parchment bg-cream px-1.5 py-0.5">
                      Size {item.size}
                    </span>
                    <span
                      className={`border px-1.5 py-0.5 ${
                        item.mode === "RENT"
                          ? "border-gold/50 bg-gold/10 text-gold-deep"
                          : "border-parchment bg-cream"
                      }`}
                    >
                      {item.mode === "RENT" ? "3-Day Rental" : "Purchase"}
                    </span>
                  </div>

                  <div className="mt-auto pt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-parchment bg-cream/50">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.key, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="px-2 py-1.5 text-espresso hover:bg-sand transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs tabular-nums font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.key, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="px-2 py-1.5 text-espresso hover:bg-sand transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-espresso tabular-nums">
                        {formatINR(item.unitPrice * item.quantity)}
                      </div>
                      {item.deposit > 0 && (
                        <div className="text-[10px] text-muted">
                          + {formatINR(item.deposit * item.quantity)} deposit
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary Footer */}
        {items.length > 0 && (
          <div className="border-t border-parchment bg-cream/70 px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-umber">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              {depositTotal > 0 && (
                <div className="flex justify-between text-umber">
                  <span>Refundable Rental Deposit</span>
                  <span className="tabular-nums">{formatINR(depositTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-umber">
                <span>Insured Shipping</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? "Complimentary" : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-medium text-espresso pt-2 border-t border-parchment">
                <span className="font-serif text-lg">Estimated Total</span>
                <span className="tabular-nums">{formatINR(totalAmount)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              id="drawer-checkout-button"
              className="w-full inline-flex items-center justify-center gap-2 bg-espresso hover:bg-charcoal text-ivory py-3.5 text-xs tracking-[0.22em] uppercase transition-colors border border-espresso"
            >
              Proceed to Checkout
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <p className="text-[10px] text-center tracking-[0.14em] uppercase text-muted">
              Razorpay Test Mode &amp; Cash on Delivery Available
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
