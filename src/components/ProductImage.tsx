"use client";

import React, { useEffect, useRef, useState } from "react";

interface ProductImageProps {
  src: string;
  altSrc?: string | null;
  alt: string;
  sku: string;
  collection?: string;
  color?: string;
  className?: string;
  priority?: boolean;
  darkFallback?: boolean;
  compact?: boolean;
}

const SWATCH_MAP: Record<string, string> = {
  crimson: "#7a1f26",
  red: "#8d2226",
  wine: "#4f1a27",
  plum: "#49243b",
  purple: "#4e3357",
  lavender: "#a898b3",
  pink: "#c98996",
  pastel: "#d6b8b2",
  peach: "#d99e82",
  coral: "#c66f5b",
  orange: "#c4622a",
  rust: "#9e4b2c",
  yellow: "#cfa037",
  mustard: "#b5852d",
  gold: "#b08a48",
  bronze: "#8d6338",
  emerald: "#1e4b3c",
  green: "#2f5d46",
  olive: "#5d623b",
  mint: "#90b4a2",
  teal: "#1d5b5e",
  aqua: "#5f9ea0",
  turquoise: "#2b8a8e",
  blue: "#28486d",
  indigo: "#263358",
  ivory: "#e8dfd1",
  silver: "#9da2a6",
  black: "#1f1b19",
  mauve: "#8e6c78",
  multicolor: "#b08a48",
};

export function ProductImage({
  src,
  altSrc,
  alt,
  sku,
  collection,
  color,
  className = "",
  darkFallback = false,
  compact = false,
}: ProductImageProps) {
  const [primaryError, setPrimaryError] = useState(false);
  const [altError, setAltError] = useState(false);
  const [altLoaded, setAltLoaded] = useState(false);
  const primaryRef = useRef<HTMLImageElement | null>(null);
  const altRef = useRef<HTMLImageElement | null>(null);

  // Reset error state when src changes (e.g., thumbnail switch)
  useEffect(() => {
    setPrimaryError(false);
  }, [src]);

  useEffect(() => {
    setAltError(false);
    setAltLoaded(false);
  }, [altSrc]);

  // Catch images that already failed to load during SSR before React hydration
  useEffect(() => {
    const img = primaryRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setPrimaryError(true);
    }
  }, [src]);

  useEffect(() => {
    const img = altRef.current;
    if (img && img.complete) {
      if (img.naturalWidth === 0) {
        setAltError(true);
      } else {
        setAltLoaded(true);
      }
    }
  }, [altSrc]);

  const swatchHex = color ? SWATCH_MAP[color.toLowerCase()] || "#b08a48" : "#b08a48";
  const showAlt = Boolean(altSrc && !altError && !primaryError);

  if (primaryError) {
    if (compact) {
      return (
        <div
          className={`relative w-full h-full flex flex-col items-center justify-center p-1.5 select-none overflow-hidden ${
            darkFallback ? "atelier-weave-dark text-ivory" : "atelier-weave text-espresso"
          } ${className}`}
        >
          <div
            className={`absolute inset-1 border pointer-events-none ${
              darkFallback ? "border-gold/35" : "border-gold/40"
            }`}
          />
          <span
            className={`relative z-10 font-serif text-lg leading-none tracking-[0.08em] ${
              darkFallback ? "text-gold-light" : "text-espresso/85"
            }`}
          >
            UP
          </span>
          <span
            className={`relative z-10 text-[7px] tracking-[0.12em] uppercase mt-1 truncate max-w-full px-1 ${
              darkFallback ? "text-ivory/60" : "text-umber"
            }`}
          >
            {sku}
          </span>
        </div>
      );
    }

    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center p-5 select-none overflow-hidden ${
          darkFallback ? "atelier-weave-dark text-ivory" : "atelier-weave text-espresso"
        } ${className}`}
      >
        {/* Double couture border frame */}
        <div
          className={`absolute inset-2.5 border pointer-events-none ${
            darkFallback ? "border-gold/35" : "border-gold/40"
          }`}
        />
        <div
          className={`absolute inset-3.5 border pointer-events-none ${
            darkFallback ? "border-ivory/10" : "border-espresso/10"
          }`}
        />

        {/* Centered Editorial Composition — never collides with corner badges */}
        <div className="relative z-10 flex flex-col items-center text-center px-3">
          <div className="flex items-center gap-2 mb-3">
            <span
              className="w-2 h-2 rounded-full border border-espresso/20"
              style={{ backgroundColor: swatchHex }}
              title={color || "Couture Finish"}
            />
            <span
              className={`text-[10px] tracking-[0.22em] uppercase ${
                darkFallback ? "text-gold-light" : "text-gold-deep"
              }`}
            >
              {sku}
            </span>
          </div>

          <span
            className={`font-serif text-5xl md:text-6xl tracking-[0.1em] font-light leading-none ${
              darkFallback ? "text-gold-light/90" : "text-espresso/85"
            }`}
          >
            UP
          </span>

          <div className="w-10 h-px bg-gold/60 my-3.5" />

          <span
            className={`text-[10px] tracking-[0.24em] uppercase leading-relaxed ${
              darkFallback ? "text-ivory/70" : "text-umber"
            }`}
          >
            {collection || "UNIQPAL Atelier"}
          </span>
          {color && (
            <span
              className={`mt-1 font-serif italic text-xs ${
                darkFallback ? "text-ivory/50" : "text-muted"
              }`}
            >
              {color} Edition
            </span>
          )}
        </div>

        {/* Bottom subtle indicator */}
        <div
          className={`absolute bottom-5 inset-x-0 text-center z-10 text-[9px] tracking-[0.24em] uppercase ${
            darkFallback ? "text-ivory/40" : "text-muted"
          }`}
        >
          Lookbook Plate
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-cream ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={primaryRef}
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setPrimaryError(true)}
        className={`w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-[1.04] ${
          showAlt && altLoaded ? "group-hover:opacity-0" : ""
        }`}
      />
      {showAlt && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={altRef}
          src={altSrc!}
          alt={`${alt} alternate view`}
          loading="lazy"
          onLoad={() => setAltLoaded(true)}
          onError={() => setAltError(true)}
          className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 group-hover:scale-[1.04] transition-all duration-700 ease-out"
        />
      )}
    </div>
  );
}
