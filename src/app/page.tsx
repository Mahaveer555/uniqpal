import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Truck, Scissors } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { RoyalExperienceSections } from "@/components/RoyalExperienceSections";

export const dynamic = "force-dynamic";

const EDITORIAL_CHAPTERS = [
  {
    title: "Sangeet & Cocktail",
    subtitle: "Mirror-work silhouettes spun for midnight dancing",
    image: "/editorial/sangeet.jpg",
    href: "/collections?collection=sangeet-cocktail",
    tag: "Chapter I",
  },
  {
    title: "Royal Rajputi Poshak",
    subtitle: "Heirloom Rajasthani gota-zari and shaded odhanis",
    image: "/editorial/poshak.jpg",
    href: "/collections?collection=rajputi-poshak",
    tag: "Chapter II",
  },
  {
    title: "Kundan & Polki Atelier",
    subtitle: "Chokers, rani haars, and heirloom bridal finishing",
    image: "/editorial/jewellery.jpg",
    href: "/collections?collection=bridal-jewellery",
    tag: "Chapter III",
  },
];

export default async function HomePage() {
  const products = await prisma.product.findMany({
    orderBy: [{ featured: "desc" }, { sku: "asc" }],
  });

  const serializableProducts = products.map((p) => ({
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
  }));

  return (
    <div className="bg-ivory">
      {/* FULL-BLEED EDITORIAL HERO */}
      <section className="relative min-h-[82vh] max-h-[860px] w-full flex items-end overflow-hidden bg-espresso">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/editorial/hero.jpg"
          alt="UNIQPAL Bridal Couture Campaign in Rajasthani Palace Courtyard"
          className="absolute inset-0 w-full h-full object-cover object-[50%_28%] scale-[1.01]"
        />
        {/* Luxury espresso gradient scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#16100d]/92 via-[#16100d]/35 to-[#16100d]/15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#16100d]/65 via-transparent to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 pb-14 sm:pb-20 pt-28">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-[11px] tracking-[0.34em] uppercase text-gold-light mb-4">
              The 2026 Bridal &amp; Festive Anthology · Kota, Rajasthan
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-ivory font-light leading-[1.03] tracking-[0.01em]">
              Heirloom Indian Couture,{" "}
              <span className="italic text-gold-light font-normal">
                Reimagined.
              </span>
            </h1>
            <p className="mt-5 text-sm sm:text-base text-ivory/80 max-w-xl leading-relaxed">
              Hand-embroidered bridal lehengas, regal Rajputi poshaks, and Kundan polki sets crafted for every ceremony — available to own forever or reserve for a 3-day celebration.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/collections"
                className="inline-flex items-center gap-3 bg-gold hover:bg-gold-light text-espresso px-8 py-3.5 text-[11px] tracking-[0.22em] uppercase font-medium transition-colors"
              >
                Explore All {serializableProducts.length} Pieces
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/collections?collection=bridal-lehengas"
                className="inline-flex items-center gap-3 border border-ivory/45 hover:border-gold-light text-ivory hover:text-gold-light px-8 py-3.5 text-[11px] tracking-[0.22em] uppercase transition-colors backdrop-blur-xs"
              >
                Shop Bridal Edit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE STRIP */}
      <div className="bg-espresso text-gold-light border-y border-gold/25 py-3.5 overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee text-[10px] sm:text-[11px] tracking-[0.28em] uppercase">
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center shrink-0">
              <span className="mx-8">Hand-Embroidered Zardozi</span>
              <span className="text-gold/50">✦</span>
              <span className="mx-8">Royal Rajputi Poshaks</span>
              <span className="text-gold/50">✦</span>
              <span className="mx-8">Kundan &amp; Polki Atelier</span>
              <span className="text-gold/50">✦</span>
              <span className="mx-8">Own or 3-Day Couture Rental</span>
              <span className="text-gold/50">✦</span>
              <span className="mx-8">XS – XXL Tailored Fit</span>
              <span className="text-gold/50">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* EDITORIAL CHAPTERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[11px] tracking-[0.28em] uppercase text-gold-deep mb-2">
              Curated Chapters
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl text-espresso font-light leading-tight">
              Dressed for Every Ceremony
            </h2>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-espresso hover:text-gold-deep border-b border-espresso/30 hover:border-gold pb-1 transition-colors self-start md:self-auto"
          >
            View Complete Archive
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {EDITORIAL_CHAPTERS.map((chapter) => (
            <Link
              key={chapter.title}
              href={chapter.href}
              className="group relative aspect-[3/4] overflow-hidden border border-parchment hover:border-gold transition-colors bg-espresso block"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={chapter.image}
                alt={chapter.title}
                className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16100d]/88 via-[#16100d]/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-ivory">
                <span className="text-[10px] tracking-[0.26em] uppercase text-gold-light">
                  {chapter.tag}
                </span>
                <h3 className="font-serif text-3xl font-light mt-1.5 group-hover:text-gold-light transition-colors">
                  {chapter.title}
                </h3>
                <p className="text-xs text-ivory/75 mt-2 leading-relaxed max-w-xs">
                  {chapter.subtitle}
                </p>
                <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-gold-light mt-4">
                  Enter Chapter
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* INTERACTIVE PRODUCT GRID WITH CATEGORY FILTERS */}
      <section
        id="catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 border-t border-parchment"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-[11px] tracking-[0.28em] uppercase text-gold-deep mb-2">
            The Couture Archive
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl text-espresso font-light">
            Filter by Silhouette &amp; Craft
          </h2>
          <p className="text-sm text-umber mt-3 leading-relaxed">
            Every garment is individually cataloged from our flagship collection with dual purchase and 3-day rental pricing.
          </p>
        </div>

        <CatalogBrowser
          products={serializableProducts}
          compact={true}
          pageSize={12}
        />

        <div className="mt-12 text-center">
          <Link
            href="/collections"
            className="inline-flex items-center gap-3 bg-espresso text-ivory hover:bg-charcoal px-10 py-4 text-[11px] tracking-[0.22em] uppercase transition-colors"
          >
            Open Full Filterable Catalog
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* SHAGUN GIFT, जोड़े का आशीर्वाद & VIP PASS */}
      <RoyalExperienceSections />

      {/* HERITAGE & PROMISE BAND */}
      <section className="bg-charcoal text-ivory border-y border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] tracking-[0.3em] uppercase text-gold-light mb-3">
                The UNIQPAL Standard
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-light leading-tight">
                Crafted in Rajasthan, Delivered Nationwide.
              </h2>
              <p className="text-sm text-ivory/70 mt-4 leading-relaxed">
                Whether you choose to own an heirloom bridal piece forever or reserve a show-stopping ensemble for Sangeet, our Kota atelier handles fitting adjustments, sanitization, and insured dispatch.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                {
                  icon: Scissors,
                  title: "Tailored XS to XXL",
                  desc: "Custom blouse & lehenga sizing checked by our master darzis before dispatch.",
                },
                {
                  icon: Sparkles,
                  title: "7-Point Sanitization",
                  desc: "Steam-pressed, quality-audited, and packed in breathable muslin garment covers.",
                },
                {
                  icon: Truck,
                  title: "Insured Pan-India Delivery",
                  desc: "Complimentary shipping on all orders above ₹10,000 with full tracking.",
                },
                {
                  icon: ShieldCheck,
                  title: "Secure Razorpay & COD",
                  desc: "Pay effortlessly via Razorpay test checkout or reserve with Cash on Delivery.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="border border-gold/25 bg-espresso/60 p-6"
                  >
                    <Icon
                      className="w-5 h-5 text-gold-light mb-3"
                      strokeWidth={1.4}
                    />
                    <h3 className="font-serif text-2xl text-ivory font-normal">
                      {item.title}
                    </h3>
                    <p className="text-xs text-ivory/65 mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
