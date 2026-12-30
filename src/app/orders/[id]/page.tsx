import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ArrowRight, Package, MapPin, CreditCard } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  ORDER_STATUS_META,
  formatDate,
  formatINR,
} from "@/lib/format";
import { ProductImage } from "@/components/ProductImage";

export const dynamic = "force-dynamic";

const TIMELINE_STEPS = [
  { key: "PLACED", label: "Placed" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "TAILORING", label: "Tailoring & QC" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
];

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderNumber: id }] },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  const statusMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.PLACED;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
      {/* Celebration Header */}
      <div className="text-center border border-gold/40 bg-cream/60 px-6 py-12 mb-10">
        <div className="w-16 h-16 border border-gold bg-espresso text-gold-light flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8" strokeWidth={1.4} />
        </div>
        <p className="text-[11px] tracking-[0.3em] uppercase text-gold-deep">
          Thank You, {order.customerName}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-espresso font-light mt-2">
          Your Couture Order is Received
        </h1>
        <p className="text-sm text-umber mt-3">
          Order Reference:{" "}
          <strong className="text-espresso font-semibold tracking-wider">
            {order.orderNumber}
          </strong>
          <span className="mx-2 text-parchment">|</span>
          {formatDate(order.createdAt)}
        </p>
        <div className="mt-5 inline-flex items-center gap-2">
          <span
            className={`px-3 py-1 text-[10px] tracking-[0.2em] uppercase border ${statusMeta.badgeClass}`}
          >
            {statusMeta.label}
          </span>
          <span className="px-3 py-1 text-[10px] tracking-[0.2em] uppercase border border-parchment bg-ivory text-umber">
            Payment: {order.paymentStatus}
          </span>
        </div>
      </div>

      {/* Fulfillment Progress */}
      {statusMeta.stepIndex >= 0 && (
        <div className="mb-10 px-2">
          <div className="grid grid-cols-5 gap-2">
            {TIMELINE_STEPS.map((step, idx) => {
              const reached = idx <= statusMeta.stepIndex;
              return (
                <div key={step.key} className="flex flex-col items-center text-center">
                  <div className="w-full flex items-center mb-2">
                    <div
                      className={`h-0.5 flex-1 ${
                        idx === 0
                          ? "bg-transparent"
                          : reached
                          ? "bg-gold"
                          : "bg-parchment"
                      }`}
                    />
                    <div
                      className={`w-3.5 h-3.5 border shrink-0 ${
                        reached
                          ? "bg-espresso border-gold"
                          : "bg-ivory border-parchment"
                      }`}
                    />
                    <div
                      className={`h-0.5 flex-1 ${
                        idx === TIMELINE_STEPS.length - 1
                          ? "bg-transparent"
                          : idx < statusMeta.stepIndex
                          ? "bg-gold"
                          : "bg-parchment"
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[9px] sm:text-[10px] tracking-[0.14em] uppercase ${
                      reached ? "text-espresso font-medium" : "text-muted"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Details Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="border border-parchment bg-ivory p-6 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-gold-deep mb-3">
            <MapPin className="w-3.5 h-3.5" />
            Delivery Address
          </div>
          <p className="font-medium text-espresso">{order.customerName}</p>
          <p className="text-umber">{order.addressLine1}</p>
          {order.addressLine2 && (
            <p className="text-umber">{order.addressLine2}</p>
          )}
          <p className="text-umber">
            {order.city}, {order.state} — {order.pincode}
          </p>
          <p className="text-muted pt-1">{order.customerPhone}</p>
          <p className="text-muted">{order.customerEmail}</p>
        </div>

        <div className="border border-parchment bg-ivory p-6 space-y-2 text-sm">
          <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-gold-deep mb-3">
            <CreditCard className="w-3.5 h-3.5" />
            Payment Information
          </div>
          <p className="font-medium text-espresso">
            {order.paymentMethod === "RAZORPAY"
              ? "Razorpay Online (Test Mode)"
              : "Cash on Delivery (COD)"}
          </p>
          <p className="text-umber">
            Status:{" "}
            <strong className="text-espresso">{order.paymentStatus}</strong>
          </p>
          {order.razorpayPaymentId && (
            <p className="text-xs text-muted font-mono pt-1">
              Payment ID: {order.razorpayPaymentId}
            </p>
          )}
          {order.notes && (
            <p className="text-xs text-umber pt-2 border-t border-parchment mt-2">
              <span className="uppercase tracking-[0.14em] text-[10px] text-muted block">
                Tailoring Notes
              </span>
              {order.notes}
            </p>
          )}
        </div>
      </div>

      {/* Itemized List */}
      <div className="border border-parchment bg-ivory mb-10">
        <div className="flex items-center gap-2 px-6 py-4 bg-cream/60 border-b border-parchment text-[10px] tracking-[0.22em] uppercase text-gold-deep">
          <Package className="w-3.5 h-3.5" />
          Ordered Pieces ({order.items.length})
        </div>
        <div className="divide-y divide-parchment">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 p-5 sm:p-6">
              <div className="w-18 h-24 shrink-0 border border-parchment overflow-hidden">
                <ProductImage
                  src={item.image}
                  alt={item.title}
                  sku={item.sku}
                  compact
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] tracking-[0.18em] uppercase text-muted">
                  {item.sku}
                </p>
                <p className="font-serif text-xl text-espresso mt-0.5">
                  {item.title}
                </p>
                <p className="text-[11px] tracking-[0.14em] uppercase text-umber mt-1">
                  Size {item.size} ·{" "}
                  {item.mode === "RENT" ? "3-Day Rental" : "Purchase"} · Qty{" "}
                  {item.quantity}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-medium text-espresso tabular-nums">
                  {formatINR(item.lineTotal)}
                </p>
                {item.deposit > 0 && (
                  <p className="text-[10px] text-muted mt-1">
                    +{formatINR(item.deposit * item.quantity)} deposit
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-cream/50 border-t border-parchment px-6 py-5 space-y-2 text-sm max-w-sm ml-auto">
          <div className="flex justify-between text-umber">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatINR(order.subtotal)}</span>
          </div>
          {order.depositTotal > 0 && (
            <div className="flex justify-between text-umber">
              <span>Refundable Deposit</span>
              <span className="tabular-nums">
                {formatINR(order.depositTotal)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-umber">
            <span>Shipping</span>
            <span className="tabular-nums">
              {order.shippingFee === 0
                ? "Complimentary"
                : formatINR(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between text-base font-semibold text-espresso pt-2 border-t border-parchment">
            <span className="font-serif text-xl">Total</span>
            <span className="tabular-nums">{formatINR(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 bg-espresso text-ivory hover:bg-charcoal px-8 py-3.5 text-[11px] tracking-[0.22em] uppercase transition-colors"
        >
          Continue Exploring
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 border border-espresso/30 hover:border-gold text-espresso px-8 py-3.5 text-[11px] tracking-[0.22em] uppercase transition-colors"
        >
          Track in Admin Portal
        </Link>
      </div>
    </div>
  );
}
