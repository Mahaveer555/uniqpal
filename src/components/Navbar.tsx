"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, Menu, X, ShieldCheck } from "lucide-react";
import { useCart } from "./CartContext";

const NAV_LINKS = [
  { label: "Collections", href: "/collections" },
  { label: "Bridal", href: "/collections?collection=bridal-lehengas" },
  { label: "Sangeet", href: "/collections?collection=sangeet-cocktail" },
  { label: "Rajputi Poshak", href: "/collections?collection=rajputi-poshak" },
  { label: "Jewellery", href: "/collections?collection=bridal-jewellery" },
];

const EXPERIENCE_LINKS = [
  { label: "Shagun Gift", href: "/#shagun-gift" },
  { label: "🙏 जोड़े का आशीर्वाद", href: "/#jode-ka-aashirvad" },
  { label: "VIP Pass", href: "/#vip-pass" },
];

export function Navbar() {
  const { itemCount, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Subtle Top Couture Strip */}
      <div className="bg-espresso text-ivory/90 text-[10px] sm:text-[11px] tracking-[0.22em] uppercase py-2 px-4 text-center border-b border-gold/25">
        Complimentary Insured Shipping Across India Over ₹10,000 &nbsp;·&nbsp; Buy &amp; Couture Rental Available
      </div>

      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? "bg-ivory/95 backdrop-blur-md border-parchment shadow-sm"
            : "bg-ivory border-parchment/70"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-18 sm:h-20 flex items-center justify-between gap-4">
          {/* Left: Mobile toggle + Desktop left links */}
          <div className="flex items-center gap-6 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 text-espresso hover:text-gold-deep transition-colors"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <nav className="hidden lg:flex items-center gap-6">
              {NAV_LINKS.slice(0, 3).map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-[11px] tracking-[0.18em] uppercase text-espresso/85 hover:text-gold-deep transition-colors whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Center Wordmark */}
          <Link
            href="/"
            className="flex flex-col items-center shrink-0 group"
            aria-label="UNIQPAL Home"
          >
            <span className="font-serif text-2xl sm:text-3xl tracking-[0.26em] text-espresso font-medium leading-none group-hover:text-gold-deep transition-colors">
              UNIQPAL
            </span>
            <span className="text-[9px] tracking-[0.34em] uppercase text-gold-deep mt-1">
              Kota · Est. Couture
            </span>
          </Link>

          {/* Right Links + Admin + Bag */}
          <div className="flex items-center justify-end gap-5 flex-1">
            <nav className="hidden lg:flex items-center gap-6">
              {NAV_LINKS.slice(3).map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-[11px] tracking-[0.18em] uppercase text-espresso/85 hover:text-gold-deep transition-colors whitespace-nowrap"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] tracking-[0.16em] uppercase text-umber hover:text-espresso transition-colors whitespace-nowrap"
              title="Order Management"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-gold-deep" strokeWidth={1.6} />
              Admin
            </Link>

            <button
              type="button"
              id="nav-cart-button"
              onClick={openCart}
              aria-label={`Open shopping bag (${itemCount} items)`}
              className="relative inline-flex items-center gap-2 border border-espresso/20 hover:border-gold bg-transparent px-3 py-2 text-[11px] tracking-[0.16em] uppercase text-espresso transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">Bag</span>
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-espresso text-ivory text-[10px] font-medium tabular-nums">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Dedicated Experience Bar: Shagun Gift | 🙏 जोड़े का आशीर्वाद | VIP Pass */}
        <div className="border-t border-parchment/80 bg-ivory/95">
          <nav
            aria-label="Special wedding experiences"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-center gap-6 sm:gap-12 overflow-x-auto py-2.5"
          >
            {EXPERIENCE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs sm:text-[13px] font-medium tracking-[0.04em] text-espresso hover:text-gold-deep transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-espresso/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full bg-ivory border-r border-parchment flex flex-col p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-parchment pb-4">
              <div>
                <div className="font-serif text-xl tracking-[0.24em] text-espresso">
                  UNIQPAL
                </div>
                <div className="text-[9px] tracking-[0.28em] uppercase text-gold-deep">
                  Forever&apos;s Need
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-espresso"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
            <nav className="flex flex-col mt-6 divide-y divide-parchment/70">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-4 text-xs tracking-[0.2em] uppercase text-espresso hover:text-gold-deep transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              {EXPERIENCE_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-4 text-sm font-medium text-espresso hover:text-gold-deep transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-4 text-xs tracking-[0.2em] uppercase text-gold-deep flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
                Admin Orders
              </Link>
            </nav>
            <div className="mt-auto pt-6 border-t border-parchment text-xs text-umber leading-relaxed">
              <p className="font-medium text-espresso uppercase tracking-[0.14em] text-[10px] mb-1">
                Kota Flagship Showroom
              </p>
              <p>858, Keshavpura, Sector 7, Kota, Rajasthan</p>
              <p className="mt-1">+91 81071 77492</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
