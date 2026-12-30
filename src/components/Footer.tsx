import React from "react";
import Link from "next/link";
import { BRAND_INFO } from "@/lib/format";

export function Footer() {
  return (
    <footer className="bg-espresso text-ivory/85 border-t border-gold/30 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-ivory/10">
          {/* Brand */}
          <div className="md:col-span-5">
            <div className="font-serif text-3xl tracking-[0.26em] text-ivory">
              {BRAND_INFO.name}
            </div>
            <p className="text-[10px] tracking-[0.32em] uppercase text-gold-light mt-1.5">
              {BRAND_INFO.tagline}
            </p>
            <p className="text-sm text-ivory/65 mt-5 max-w-sm leading-relaxed">
              Heirloom Indian bridal couture, Rajasthani Rajputi poshaks, and handcrafted Kundan polki sets — curated in Kota for weddings across India.
            </p>
          </div>

          {/* Collections */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] tracking-[0.22em] uppercase text-gold-light mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/70">
              <li>
                <Link href="/collections?collection=bridal-lehengas" className="hover:text-gold-light transition-colors">
                  Bridal Lehengas
                </Link>
              </li>
              <li>
                <Link href="/collections?collection=sangeet-cocktail" className="hover:text-gold-light transition-colors">
                  Sangeet &amp; Cocktail
                </Link>
              </li>
              <li>
                <Link href="/collections?collection=haldi-mehendi" className="hover:text-gold-light transition-colors">
                  Haldi &amp; Mehendi
                </Link>
              </li>
              <li>
                <Link href="/collections?collection=rajputi-poshak" className="hover:text-gold-light transition-colors">
                  Royal Rajputi Poshak
                </Link>
              </li>
              <li>
                <Link href="/collections?collection=bridal-jewellery" className="hover:text-gold-light transition-colors">
                  Bridal Jewellery Sets
                </Link>
              </li>
            </ul>
          </div>

          {/* Atelier & Contact */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] tracking-[0.22em] uppercase text-gold-light mb-4">
              Flagship Atelier
            </h3>
            <div className="space-y-2 text-sm text-ivory/70 leading-relaxed">
              <p>{BRAND_INFO.address}</p>
              <p>{BRAND_INFO.hours}</p>
              <p className="pt-2 text-ivory">{BRAND_INFO.phone}</p>
              <p>{BRAND_INFO.email}</p>
              <p className="text-gold-light text-xs tracking-[0.16em] uppercase pt-1">
                {BRAND_INFO.instagram}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] tracking-[0.16em] uppercase text-ivory/45">
          <p>© {new Date().getFullYear()} {BRAND_INFO.name} FASHION. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/collections" className="hover:text-gold-light transition-colors">
              Full Catalog
            </Link>
            <Link href="/#shagun-gift" className="hover:text-gold-light transition-colors">
              Shagun Gift
            </Link>
            <Link href="/#jode-ka-aashirvad" className="hover:text-gold-light transition-colors">
              🙏 जोड़े का आशीर्वाद
            </Link>
            <Link href="/#vip-pass" className="hover:text-gold-light transition-colors">
              VIP Pass
            </Link>
            <Link href="/admin" className="hover:text-gold-light transition-colors">
              Atelier Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
