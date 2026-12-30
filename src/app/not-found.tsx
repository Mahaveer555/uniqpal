import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-28 text-center">
      <p className="text-[11px] tracking-[0.3em] uppercase text-gold-deep">
        404 · Atelier Archive
      </p>
      <h1 className="font-serif text-5xl text-espresso font-light mt-2">
        Piece Not Found
      </h1>
      <p className="text-sm text-umber mt-4 mb-8 leading-relaxed">
        The creation or order you are looking for may have moved or been archived.
      </p>
      <Link
        href="/collections"
        className="inline-flex items-center gap-2 bg-espresso text-ivory px-8 py-3.5 text-[11px] tracking-[0.22em] uppercase hover:bg-charcoal transition-colors"
      >
        Return to Collections
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
