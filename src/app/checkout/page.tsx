"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Banknote,
  ShieldCheck,
  ArrowRight,
  Lock,
  CheckCircle2,
  X,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/components/CartContext";
import { ProductImage } from "@/components/ProductImage";
import { formatINR } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const INDIAN_STATES = [
  "Rajasthan",
  "Maharashtra",
  "Delhi",
  "Gujarat",
  "Karnataka",
  "Uttar Pradesh",
  "Madhya Pradesh",
  "Tamil Nadu",
  "Telangana",
  "West Bengal",
  "Punjab",
  "Haryana",
  "Bihar",
  "Kerala",
  "Goa",
  "Assam",
  "Uttarakhand",
  "Himachal Pradesh",
  "Other",
];

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, depositTotal, shippingFee, totalAmount, clearCart } =
    useCart();

  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">(
    "RAZORPAY"
  );
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "Rajasthan",
    pincode: "",
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Interactive Razorpay Test Simulator Modal state (used when .env test keys are blank)
  const [simModal, setSimModal] = useState<{
    orderId: string;
    orderNumber: string;
    razorpayOrderId: string;
    amount: number;
  } | null>(null);
  const [simProcessing, setSimProcessing] = useState(false);

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError(null);
  };

  const buildPayload = () => ({
    ...form,
    items: items.map((i) => ({
      productId: i.productId,
      size: i.size,
      mode: i.mode,
      quantity: i.quantity,
    })),
  });

  const handleCOD = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...buildPayload(), paymentMethod: "COD" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Unable to place order");
        return;
      }
      clearCart();
      router.push(`/orders/${data.order.id}`);
    } catch {
      setError("Network error while placing your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRazorpay = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not start Razorpay test checkout");
        setSubmitting(false);
        return;
      }

      if (data.simulated) {
        setSimModal({
          orderId: data.order.id,
          orderNumber: data.order.orderNumber,
          razorpayOrderId: data.razorpayOrderId,
          amount: data.order.totalAmount,
        });
        setSubmitting(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Failed to load Razorpay Checkout script.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "UNIQPAL FASHION",
        description: `Couture Order ${data.order.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: form.customerName,
          email: form.customerEmail,
          contact: form.customerPhone,
        },
        theme: { color: "#1c1512" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: data.order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              simulated: false,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.ok) {
            clearCart();
            router.push(`/orders/${data.order.id}`);
          } else {
            setError(verifyData.error || "Payment verification failed");
          }
        },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
      });
      rzp.open();
    } catch {
      setError("Network error while initializing Razorpay checkout.");
      setSubmitting(false);
    }
  };

  const confirmSimulatedPayment = async () => {
    if (!simModal) return;
    setSimProcessing(true);
    try {
      const fakePayId = `pay_test_${Date.now().toString(36).toUpperCase()}`;
      const res = await fetch("/api/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: simModal.orderId,
          razorpayOrderId: simModal.razorpayOrderId,
          razorpayPaymentId: fakePayId,
          simulated: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Test payment verification failed");
        setSimProcessing(false);
        return;
      }
      setSimModal(null);
      clearCart();
      router.push(`/orders/${simModal.orderId}`);
    } catch {
      setError("Could not confirm simulated payment.");
      setSimProcessing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === "RAZORPAY") {
      handleRazorpay();
    } else {
      handleCOD();
    }
  };

  if (items.length === 0 && !simModal) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 border border-gold/40 bg-cream flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-6 h-6 text-gold-deep" strokeWidth={1.3} />
        </div>
        <h1 className="font-serif text-4xl text-espresso font-light">
          Your Checkout Bag is Empty
        </h1>
        <p className="text-sm text-umber mt-3 mb-8">
          Select a bridal lehenga, Rajputi poshak, or Kundan set before proceeding to checkout.
        </p>
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 bg-espresso text-ivory px-8 py-3.5 text-[11px] tracking-[0.22em] uppercase hover:bg-charcoal transition-colors"
        >
          Browse Couture Collection
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      <div className="border-b border-parchment pb-6 mb-10">
        <p className="text-[11px] tracking-[0.28em] uppercase text-gold-deep">
          Secure Checkout
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-espresso font-light mt-1">
          Complete Your Order
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
      >
        {/* Left: Shipping Address + Payment Method */}
        <div className="lg:col-span-7 space-y-10">
          {error && (
            <div className="border border-sindoor/40 bg-[#f6e8e9] text-sindoor px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {/* Step 1: Delivery Address */}
          <section className="space-y-5">
            <div className="flex items-center gap-3 border-b border-parchment pb-3">
              <span className="w-7 h-7 bg-espresso text-gold-light text-xs font-medium flex items-center justify-center">
                1
              </span>
              <h2 className="font-serif text-2xl text-espresso">
                Delivery &amp; Contact Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  id="checkout-name"
                  value={form.customerName}
                  onChange={(e) => updateField("customerName", e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  id="checkout-email"
                  value={form.customerEmail}
                  onChange={(e) => updateField("customerEmail", e.target.value)}
                  placeholder="priya@example.com"
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  id="checkout-phone"
                  value={form.customerPhone}
                  onChange={(e) => updateField("customerPhone", e.target.value)}
                  placeholder="9829012345"
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  Street Address / Flat / House No. *
                </label>
                <input
                  required
                  type="text"
                  id="checkout-address1"
                  value={form.addressLine1}
                  onChange={(e) => updateField("addressLine1", e.target.value)}
                  placeholder="B-42, Talwandi, Sector A"
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  Landmark / Area (Optional)
                </label>
                <input
                  type="text"
                  value={form.addressLine2}
                  onChange={(e) => updateField("addressLine2", e.target.value)}
                  placeholder="Near City Park"
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  City *
                </label>
                <input
                  required
                  type="text"
                  id="checkout-city"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  placeholder="Kota"
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors"
                />
              </div>

              <div>
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  State *
                </label>
                <select
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value)}
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  PIN Code (6 Digits) *
                </label>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  id="checkout-pincode"
                  value={form.pincode}
                  onChange={(e) =>
                    updateField("pincode", e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="324005"
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[10px] tracking-[0.2em] uppercase text-umber block mb-1.5">
                  Tailoring / Event Date Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="Event date, preferred blouse sleeve length, or delivery instructions..."
                  className="w-full bg-cream/40 border border-parchment px-4 py-3 text-sm text-espresso focus:border-gold outline-none transition-colors resize-none"
                />
              </div>
            </div>
          </section>

          {/* Step 2: Payment Method */}
          <section className="space-y-5">
            <div className="flex items-center gap-3 border-b border-parchment pb-3">
              <span className="w-7 h-7 bg-espresso text-gold-light text-xs font-medium flex items-center justify-center">
                2
              </span>
              <h2 className="font-serif text-2xl text-espresso">
                Payment Method
              </h2>
            </div>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-4 p-5 border cursor-pointer transition-all ${
                  paymentMethod === "RAZORPAY"
                    ? "border-espresso bg-cream/80"
                    : "border-parchment bg-ivory hover:border-gold"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "RAZORPAY"}
                  onChange={() => setPaymentMethod("RAZORPAY")}
                  className="mt-1 accent-[#1c1512]"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-medium text-sm text-espresso">
                      <CreditCard className="w-4 h-4 text-gold-deep" />
                      Razorpay Test Payment (UPI / Cards / Netbanking)
                    </span>
                    <span className="text-[9px] tracking-[0.2em] uppercase bg-gold/15 text-gold-deep border border-gold/40 px-2 py-0.5">
                      Test Mode
                    </span>
                  </div>
                  <p className="text-xs text-umber mt-1.5 leading-relaxed">
                    Uses your Razorpay Test Keys from <code className="text-[11px] bg-sand px-1">.env</code>, or launches an interactive Test Mode Simulator when keys are not yet configured.
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-4 p-5 border cursor-pointer transition-all ${
                  paymentMethod === "COD"
                    ? "border-espresso bg-cream/80"
                    : "border-parchment bg-ivory hover:border-gold"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                  className="mt-1 accent-[#1c1512]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-medium text-sm text-espresso">
                    <Banknote className="w-4 h-4 text-gold-deep" />
                    Cash on Delivery (COD)
                  </div>
                  <p className="text-xs text-umber mt-1.5 leading-relaxed">
                    Pay in cash or UPI upon delivery of your garment parcel. Ideal for showroom pickup and local Kota dispatch.
                  </p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Right: Sticky Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 border border-parchment bg-cream/60 p-6 sm:p-8 space-y-6">
          <div className="border-b border-parchment pb-4">
            <h2 className="font-serif text-2xl text-espresso">Order Summary</h2>
            <p className="text-[10px] tracking-[0.2em] uppercase text-muted mt-0.5">
              {items.reduce((s, i) => s + i.quantity, 0)} Couture{" "}
              {items.reduce((s, i) => s + i.quantity, 0) === 1 ? "Piece" : "Pieces"}
            </p>
          </div>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="flex gap-3.5">
                <div className="w-16 h-20 shrink-0 border border-parchment overflow-hidden">
                  <ProductImage
                    src={item.image}
                    alt={item.title}
                    sku={item.sku}
                    collection={item.collection}
                    compact
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-[16px] leading-snug text-espresso line-clamp-1">
                    {item.title}
                  </p>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-muted mt-0.5">
                    Size {item.size} · {item.mode === "RENT" ? "3-Day Rental" : "Buy"} · Qty{" "}
                    {item.quantity}
                  </p>
                  <div className="text-xs font-medium text-espresso mt-1.5 tabular-nums">
                    {formatINR(item.unitPrice * item.quantity)}
                    {item.deposit > 0 && (
                      <span className="text-[10px] text-muted ml-1.5">
                        (+{formatINR(item.deposit * item.quantity)} deposit)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-parchment pt-4 space-y-2 text-sm">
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
            <div className="flex justify-between text-lg font-medium text-espresso pt-3 border-t border-espresso/20">
              <span className="font-serif text-xl">Total Payable</span>
              <span className="tabular-nums">{formatINR(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            id="checkout-submit-button"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2.5 bg-espresso hover:bg-charcoal disabled:opacity-60 text-ivory py-4 text-xs tracking-[0.22em] uppercase font-medium transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </>
            ) : paymentMethod === "RAZORPAY" ? (
              <>
                <Lock className="w-3.5 h-3.5 text-gold-light" />
                Pay {formatINR(totalAmount)} via Razorpay Test
              </>
            ) : (
              <>
                Place COD Order — {formatINR(totalAmount)}
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 text-[10px] tracking-[0.16em] uppercase text-muted">
            <ShieldCheck className="w-3.5 h-3.5 text-gold-deep" />
            Server-Verified Pricing · Postgres Order Persistence
          </div>
        </aside>
      </form>

      {/* Razorpay Test Mode Simulator Modal */}
      {simModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Razorpay Test Mode Checkout"
        >
          <div className="absolute inset-0 bg-espresso/70 backdrop-blur-xs" />
          <div className="relative w-full max-w-md bg-ivory border border-gold shadow-2xl overflow-hidden">
            <div className="bg-espresso text-ivory px-6 py-5 flex items-center justify-between border-b border-gold/40">
              <div>
                <div className="text-[10px] tracking-[0.24em] uppercase text-gold-light">
                  Razorpay Test Mode Simulator
                </div>
                <div className="font-serif text-2xl mt-0.5">
                  UNIQPAL FASHION
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSimModal(null)}
                aria-label="Cancel payment"
                className="text-ivory/70 hover:text-ivory cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-baseline justify-between border-b border-parchment pb-4">
                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-muted">
                    Order Ref
                  </p>
                  <p className="text-sm font-medium text-espresso mt-0.5">
                    {simModal.orderNumber}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-muted">
                    Amount
                  </p>
                  <p className="font-serif text-2xl text-espresso tabular-nums">
                    {formatINR(simModal.amount)}
                  </p>
                </div>
              </div>

              <div className="bg-cream/80 border border-parchment p-4 text-xs text-umber leading-relaxed">
                No real money is charged. Live Razorpay Test Keys aren&apos;t set in <code className="bg-sand px-1">.env</code> yet, so you can simulate a successful Razorpay UPI/Card test payment right now to complete the full end-to-end flow.
              </div>

              <button
                type="button"
                id="simulate-razorpay-success"
                disabled={simProcessing}
                onClick={confirmSimulatedPayment}
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-deep hover:bg-[#163428] text-ivory py-3.5 text-xs tracking-[0.2em] uppercase font-medium transition-colors cursor-pointer"
              >
                {simProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying Payment...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Simulate Successful Test Payment
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setSimModal(null)}
                className="w-full py-2.5 text-[11px] tracking-[0.18em] uppercase text-muted hover:text-espresso transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
