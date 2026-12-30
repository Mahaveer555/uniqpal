"use client";

import React, { useState, useMemo, useSyncExternalStore } from "react";
import {
  Gift,
  Heart,
  Crown,
  Sparkles,
  Check,
  Copy,
  MessageCircle,
  Calendar,
  MapPin,
  Video,
  Scissors,
  Star,
} from "lucide-react";
import { BRAND_INFO, formatINR } from "@/lib/format";

const WHATSAPP_NUMBER = "918107177492";
const BLESSINGS_STORAGE_KEY = "uniqpal_couple_blessings_v1";
const VIP_PASS_STORAGE_KEY = "uniqpal_vip_pass_v1";

const SHAGUN_AMOUNTS = [2100, 5100, 11000, 21000, 51000];
const SHAGUN_OCCASIONS = [
  "Wedding / Bridal Trousseau",
  "Sangeet & Cocktail",
  "Haldi & Mehendi",
  "Engagement / Roka",
  "Anniversary & Festive",
];

interface BlessingEntry {
  id: string;
  couple: string;
  name: string;
  relation: string;
  city: string;
  message: string;
  createdAt: string;
  sample?: boolean;
}

const STARTER_BLESSINGS: BlessingEntry[] = [
  {
    id: "sample-1",
    couple: "Ananya & Aarav",
    name: "Sunita & Rajesh Sharma",
    relation: "Family",
    city: "Kota",
    message:
      "सदा सुखी, स्वस्थ और समृद्ध रहें। आप दोनों का साथ जीवन भर खुशियों से भरा रहे। 🙏",
    createdAt: "Sample blessing",
    sample: true,
  },
  {
    id: "sample-2",
    couple: "Kavya & Vikram",
    name: "Meera Rathore",
    relation: "Bride's Friend",
    city: "Jaipur",
    message:
      "Wishing you a lifetime of love, laughter, and timeless Rajasthani grace together!",
    createdAt: "Sample blessing",
    sample: true,
  },
  {
    id: "sample-3",
    couple: "Riya & Siddharth",
    name: "Harshvardhan Joshi",
    relation: "Well-Wisher",
    city: "Udaipur",
    message:
      "आपकी जोड़ी को ईश्वर का असीम आशीर्वाद मिले — हर दिन एक नया उत्सव हो। ✨",
    createdAt: "Sample blessing",
    sample: true,
  },
];

const BLESSING_PRESETS = [
  "सदा सुखी और समृद्ध रहें 🙏",
  "रब दी मेहर सदा बनी रहे ✨",
  "May your journey be full of love & laughter.",
  "शुभ विवाह — जीवन भर साथ निभाएँ।",
];

interface VipPassData {
  passId: string;
  name: string;
  phone: string;
  mode: "showroom" | "video";
  eventMonth: string;
  issuedAt: string;
}

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("uniqpal-storage", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("uniqpal-storage", callback);
  };
}

function readStorageSnapshot(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    window.dispatchEvent(new Event("uniqpal-storage"));
  } catch {
    // ignore storage errors
  }
}

function makeCode(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const alpha = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `${prefix}-${num}${alpha}`;
}

export function RoyalExperienceSections() {
  // === 1. SHAGUN GIFT STATE ===
  const [selectedAmount, setSelectedAmount] = useState<number>(11000);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [recipientName, setRecipientName] = useState<string>("");
  const [senderName, setSenderName] = useState<string>("");
  const [occasion, setOccasion] = useState<string>(SHAGUN_OCCASIONS[0]);
  const [giftNote, setGiftNote] = useState<string>(
    "With our warmest blessings for a radiant new beginning."
  );
  const [shagunCopied, setShagunCopied] = useState<boolean>(false);

  const effectiveAmount = (() => {
    const parsed = parseInt(customAmount.replace(/[^0-9]/g, ""), 10);
    if (!Number.isNaN(parsed) && parsed >= 501) return parsed;
    return selectedAmount;
  })();

  const shagunSummaryText = [
    `Namaste ${BRAND_INFO.name}! I would like to reserve a Shagun Gift Voucher:`,
    `• Amount: ${formatINR(effectiveAmount)}`,
    `• Occasion: ${occasion}`,
    recipientName.trim() ? `• For: ${recipientName.trim()}` : null,
    senderName.trim() ? `• From: ${senderName.trim()}` : null,
    giftNote.trim() ? `• Message: "${giftNote.trim()}"` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const shagunWhatsAppUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    shagunSummaryText
  )}`;

  const handleCopyShagun = async () => {
    try {
      await navigator.clipboard.writeText(shagunSummaryText);
      setShagunCopied(true);
      setTimeout(() => setShagunCopied(false), 2500);
    } catch {
      setShagunCopied(false);
    }
  };

  // === 2. JODE KA AASHIRVAD STATE ===
  const rawBlessings = useSyncExternalStore(
    subscribeStorage,
    () => readStorageSnapshot(BLESSINGS_STORAGE_KEY),
    () => null
  );
  const blessings = useMemo<BlessingEntry[]>(() => {
    if (!rawBlessings) return STARTER_BLESSINGS;
    try {
      const parsed = JSON.parse(rawBlessings) as BlessingEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return [...parsed, ...STARTER_BLESSINGS];
      }
    } catch {
      // ignore invalid JSON
    }
    return STARTER_BLESSINGS;
  }, [rawBlessings]);
  const [bCouple, setBCouple] = useState<string>("");
  const [bName, setBName] = useState<string>("");
  const [bRelation, setBRelation] = useState<string>("Family");
  const [bCity, setBCity] = useState<string>("");
  const [bMessage, setBMessage] = useState<string>("");
  const [bError, setBError] = useState<string>("");
  const [bSuccess, setBSuccess] = useState<string>("");

  // === 3. VIP PASS STATE ===
  const rawVipPass = useSyncExternalStore(
    subscribeStorage,
    () => readStorageSnapshot(VIP_PASS_STORAGE_KEY),
    () => null
  );
  const vipPass = useMemo<VipPassData | null>(() => {
    if (!rawVipPass) return null;
    try {
      return JSON.parse(rawVipPass) as VipPassData;
    } catch {
      return null;
    }
  }, [rawVipPass]);
  const [vipName, setVipName] = useState<string>("");
  const [vipPhone, setVipPhone] = useState<string>("");
  const [vipMode, setVipMode] = useState<"showroom" | "video">("showroom");
  const [vipEventMonth, setVipEventMonth] = useState<string>("2027-02");
  const [vipError, setVipError] = useState<string>("");

  const handleSubmitBlessing = (e: React.FormEvent) => {
    e.preventDefault();
    setBError("");
    setBSuccess("");

    if (bName.trim().length < 2) {
      setBError("Kripya apna naam likhein (minimum 2 characters).");
      return;
    }
    if (bMessage.trim().length < 5) {
      setBError("Kripya kam se kam 5 characters ka aashirvad likhein.");
      return;
    }

    const entry: BlessingEntry = {
      id: `bless-${Date.now()}`,
      couple: bCouple.trim() || "Blessed Couple",
      name: bName.trim(),
      relation: bRelation,
      city: bCity.trim() || "India",
      message: bMessage.trim(),
      createdAt: new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    };

    const userBlessings = [entry, ...blessings.filter((b) => !b.sample)];
    writeStorage(BLESSINGS_STORAGE_KEY, JSON.stringify(userBlessings));

    setBMessage("");
    setBSuccess("आपका आशीर्वाद इस डिवाइस पर जोड़ दिया गया है! 🙏");
  };

  const blessingWhatsAppUrl = (entry: BlessingEntry) =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      `🙏 जोड़े का आशीर्वाद (Keepsake Card Request)\n• For: ${entry.couple}\n• From: ${entry.name} (${entry.relation}, ${entry.city})\n• Blessing: "${entry.message}"`
    )}`;

  const handleGenerateVipPass = (e: React.FormEvent) => {
    e.preventDefault();
    setVipError("");

    const digits = vipPhone.replace(/[^0-9]/g, "");
    if (vipName.trim().length < 2) {
      setVipError("Please enter your full name.");
      return;
    }
    if (digits.length < 10) {
      setVipError("Please enter a valid 10-digit WhatsApp / mobile number.");
      return;
    }

    const nextPass: VipPassData = {
      passId: makeCode("UP-VIP"),
      name: vipName.trim(),
      phone: digits.slice(-10),
      mode: vipMode,
      eventMonth: vipEventMonth || "Upcoming Season",
      issuedAt: new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    };

    writeStorage(VIP_PASS_STORAGE_KEY, JSON.stringify(nextPass));
  };

  const vipWhatsAppUrl = vipPass
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Namaste ${BRAND_INFO.name}! I would like to confirm my VIP Pass appointment:\n• Pass ID: ${vipPass.passId}\n• Name: ${vipPass.name}\n• Mobile: +91 ${vipPass.phone}\n• Mode: ${
          vipPass.mode === "showroom"
            ? "Kota Flagship Showroom Visit"
            : "Private Video Styling Call"
        }\n• Event Month: ${vipPass.eventMonth}`
      )}`
    : "#";

  return (
    <div className="bg-ivory">
      {/* ======================================================== */}
      {/* 1. SHAGUN GIFT SECTION                                   */}
      {/* ======================================================== */}
      <section
        id="shagun-gift"
        className="scroll-mt-32 border-t border-parchment bg-ivory"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.28em] uppercase text-gold-deep mb-2">
                <Gift className="w-3.5 h-3.5" strokeWidth={1.6} />
                Auspicious Gifting · Velvet Keepsake Envelope
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl text-espresso font-light leading-tight">
                Shagun Gift
              </h2>
            </div>
            <p className="text-sm text-umber max-w-md leading-relaxed">
              Gift an auspicious UNIQPAL Shagun voucher for bridal lehengas,
              Rajputi poshaks, or Kundan jewellery — delivered digitally or in
              our gold-foil Kota atelier envelope.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Configurator Form */}
            <div className="lg:col-span-7 border border-parchment bg-cream/60 p-6 sm:p-8 space-y-6">
              <div>
                <label className="block text-[10px] tracking-[0.22em] uppercase text-umber mb-3">
                  Select Auspicious Shagun Amount
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {SHAGUN_AMOUNTS.map((amt) => {
                    const active = !customAmount && selectedAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setSelectedAmount(amt);
                          setCustomAmount("");
                        }}
                        className={`py-3 px-2 border text-xs sm:text-sm tabular-nums transition-colors cursor-pointer ${
                          active
                            ? "bg-espresso text-gold-light border-espresso font-medium"
                            : "bg-ivory text-espresso border-parchment hover:border-gold"
                        }`}
                      >
                        {formatINR(amt)}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3">
                  <input
                    type="number"
                    min={501}
                    step={100}
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Or enter custom amount (min ₹501, e.g. 31001)"
                    className="w-full bg-ivory border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso placeholder:text-muted/70 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                    Recipient / Couple Name
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Ananya & Aarav"
                    className="w-full bg-ivory border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso placeholder:text-muted/70 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                    Your Name (From)
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Sharma Family"
                    className="w-full bg-ivory border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso placeholder:text-muted/70 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                  Occasion
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full bg-ivory border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso outline-none"
                >
                  {SHAGUN_OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                  Personal Note inside Envelope
                </label>
                <textarea
                  rows={2}
                  maxLength={220}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  className="w-full bg-ivory border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso placeholder:text-muted/70 outline-none resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href={shagunWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2.5 bg-espresso hover:bg-charcoal text-ivory px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-gold-light" strokeWidth={1.6} />
                  Reserve via WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleCopyShagun}
                  className="inline-flex items-center justify-center gap-2 border border-espresso/25 hover:border-gold bg-ivory px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase text-espresso transition-colors cursor-pointer"
                >
                  {shagunCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-deep" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-gold-deep" />
                      Copy Details
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-muted">
                No payment is charged here — our Kota concierge confirms your
                Shagun voucher delivery (digital PDF or velvet envelope) on
                WhatsApp.
              </p>
            </div>

            {/* Live Shagun Envelope Preview */}
            <div className="lg:col-span-5">
              <div className="atelier-weave border-2 border-gold p-7 sm:p-9 relative shadow-sm">
                <div className="absolute top-3 right-3 text-[9px] tracking-[0.24em] uppercase text-gold-deep border border-gold/40 bg-ivory/80 px-2.5 py-1">
                  Preview
                </div>
                <div className="border border-gold/40 p-6 sm:p-7 bg-ivory/70 text-center">
                  <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-sindoor text-gold-light mb-4 shadow-sm">
                    <Sparkles className="w-5 h-5" strokeWidth={1.4} />
                  </div>
                  <p className="text-[10px] tracking-[0.32em] uppercase text-gold-deep">
                    {BRAND_INFO.name} · Shagun Envelope
                  </p>
                  <p className="text-[11px] text-umber mt-1">{occasion}</p>

                  <div className="my-6 py-4 border-y border-parchment">
                    <p className="text-[10px] tracking-[0.24em] uppercase text-muted">
                      Auspicious Value
                    </p>
                    <p className="font-serif text-5xl text-espresso font-light tabular-nums mt-1">
                      {formatINR(effectiveAmount)}
                    </p>
                  </div>

                  <p className="font-serif text-2xl text-espresso italic">
                    {recipientName.trim()
                      ? `For ${recipientName.trim()}`
                      : "For Your Beloved Couple"}
                  </p>
                  <p className="text-xs text-umber mt-3 leading-relaxed max-w-xs mx-auto">
                    “{giftNote.trim() || "Wishing joy, prosperity & grace."}”
                  </p>
                  <p className="text-[10px] tracking-[0.22em] uppercase text-gold-deep mt-5">
                    — {senderName.trim() || "With Love & Blessings"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. जोड़े का आशीर्वाद SECTION                             */}
      {/* ======================================================== */}
      <section
        id="jode-ka-aashirvad"
        className="scroll-mt-32 border-y border-parchment bg-cream/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.28em] uppercase text-gold-deep mb-2">
              <Heart className="w-3.5 h-3.5 text-sindoor" strokeWidth={1.6} />
              Couple&apos;s Blessing Wall
            </p>
            <h2 className="text-4xl sm:text-5xl text-espresso font-medium leading-snug">
              <span aria-hidden="true" className="mr-2">
                🙏
              </span>
              जोड़े का आशीर्वाद
            </h2>
            <p className="text-sm text-umber mt-3 leading-relaxed">
              दूल्हा-दुल्हन के लिए अपने शुभ संदेश और आशीर्वाद यहाँ साझा करें। आप इसे
              WhatsApp के ज़रिए UNIQPAL के गोल्ड कीपसेक कार्ड पर भी छपवा सकते हैं।
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Blessing Submission Form */}
            <form
              onSubmit={handleSubmitBlessing}
              className="lg:col-span-5 bg-ivory border border-parchment p-6 sm:p-8 space-y-4"
            >
              <h3 className="font-serif text-2xl text-espresso font-normal border-b border-parchment pb-3">
                अपना आशीर्वाद लिखें
              </h3>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                  Couple&apos;s Name (जोड़े का नाम)
                </label>
                <input
                  type="text"
                  value={bCouple}
                  onChange={(e) => setBCouple(e.target.value)}
                  placeholder="e.g. Ananya & Aarav"
                  className="w-full bg-cream/40 border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso placeholder:text-muted/70 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                    placeholder="आपका नाम"
                    className="w-full bg-cream/40 border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso placeholder:text-muted/70 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={bCity}
                    onChange={(e) => setBCity(e.target.value)}
                    placeholder="e.g. Kota"
                    className="w-full bg-cream/40 border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso placeholder:text-muted/70 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                  Relation
                </label>
                <select
                  value={bRelation}
                  onChange={(e) => setBRelation(e.target.value)}
                  className="w-full bg-cream/40 border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso outline-none"
                >
                  <option value="Family">Family / परिवार</option>
                  <option value="Bride's Friend">Bride&apos;s Friend</option>
                  <option value="Groom's Friend">Groom&apos;s Friend</option>
                  <option value="Well-Wisher">Well-Wisher / शुभचिंतक</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                  Quick Blessing Chips
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {BLESSING_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBMessage(preset)}
                      className="text-[11px] bg-cream hover:bg-sand border border-parchment hover:border-gold px-2.5 py-1 text-espresso transition-colors cursor-pointer text-left"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-umber mb-1.5">
                  Blessing Message (आशीर्वाद संदेश) *
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={320}
                  value={bMessage}
                  onChange={(e) => setBMessage(e.target.value)}
                  placeholder="Write your blessing in Hindi or English..."
                  className="w-full bg-cream/40 border border-parchment focus:border-gold px-4 py-2.5 text-sm text-espresso placeholder:text-muted/70 outline-none resize-none"
                />
              </div>

              {bError && (
                <p className="text-xs text-sindoor bg-[#f5e6e7] border border-[#d8a7aa] px-3 py-2">
                  {bError}
                </p>
              )}
              {bSuccess && (
                <p className="text-xs text-emerald-deep bg-[#e4ece7] border border-[#9bbcab] px-3 py-2">
                  {bSuccess}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-sindoor hover:bg-[#57181c] text-ivory px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase transition-colors cursor-pointer"
              >
                <span aria-hidden="true">🙏</span>
                आशीर्वाद जोड़ें (Post Blessing)
              </button>
              <p className="text-[11px] text-muted">
                Posted blessings appear below and are stored in this browser
                device. Use &ldquo;Send as Keepsake Card&rdquo; on any card to
                share it via WhatsApp.
              </p>
            </form>

            {/* Blessings Wall Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {blessings.slice(0, 6).map((entry) => (
                <article
                  key={entry.id}
                  className="bg-ivory border border-parchment hover:border-gold transition-colors p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.18em] uppercase text-gold-deep mb-3">
                      <span className="truncate">For {entry.couple}</span>
                      <span className="text-muted shrink-0">
                        {entry.sample ? "Sample" : entry.createdAt}
                      </span>
                    </div>
                    <p className="text-sm text-espresso leading-relaxed">
                      “{entry.message}”
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-parchment/80 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-serif text-lg text-espresso leading-tight">
                        {entry.name}
                      </p>
                      <p className="text-[10px] tracking-[0.16em] uppercase text-muted mt-0.5">
                        {entry.relation} · {entry.city}
                      </p>
                    </div>
                    <a
                      href={blessingWhatsAppUrl(entry)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Send blessing for keepsake card on WhatsApp"
                      className="inline-flex items-center gap-1 text-[10px] tracking-[0.14em] uppercase text-gold-deep hover:text-espresso transition-colors shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
                      Card
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. VIP PASS SECTION                                      */}
      {/* ======================================================== */}
      <section
        id="vip-pass"
        className="scroll-mt-32 atelier-weave-dark text-ivory border-b border-gold/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy & Perks */}
            <div className="lg:col-span-5">
              <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.3em] uppercase text-gold-light mb-3">
                <Crown className="w-4 h-4" strokeWidth={1.5} />
                By Appointment · Kota &amp; Pan-India
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl text-ivory font-light leading-tight">
                VIP Pass
              </h2>
              <p className="text-sm text-ivory/75 mt-4 leading-relaxed">
                Reserve your complimentary UNIQPAL Royal Atelier VIP Pass for
                dedicated bridal styling, first access to new couture drops, and
                priority tailoring before your wedding date.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  {
                    icon: Star,
                    title: "Private Bridal Suite",
                    desc: "Dedicated 1-on-1 stylist session at our Kota showroom or via live video call.",
                  },
                  {
                    icon: Sparkles,
                    title: "Early Access Drops",
                    desc: "Preview unreleased bridal lehengas, Rajputi poshaks, and Kundan sets first.",
                  },
                  {
                    icon: Scissors,
                    title: "Priority Master Fitting",
                    desc: "Express blouse alterations and trial scheduling aligned to your ceremony dates.",
                  },
                ].map((perk) => {
                  const Icon = perk.icon;
                  return (
                    <div
                      key={perk.title}
                      className="flex items-start gap-3.5 border-l-2 border-gold/50 pl-4"
                    >
                      <Icon
                        className="w-4 h-4 text-gold-light mt-1 shrink-0"
                        strokeWidth={1.5}
                      />
                      <div>
                        <p className="font-serif text-xl text-ivory leading-snug">
                          {perk.title}
                        </p>
                        <p className="text-xs text-ivory/65 mt-0.5 leading-relaxed">
                          {perk.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Pass Card / Request Form */}
            <div className="lg:col-span-7">
              {vipPass ? (
                <div className="border-2 border-gold bg-espresso/90 p-7 sm:p-10 shadow-2xl relative">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/30 pb-5">
                    <div>
                      <p className="text-[10px] tracking-[0.34em] uppercase text-gold-light">
                        {BRAND_INFO.name} Royal Atelier
                      </p>
                      <h3 className="font-serif text-3xl text-ivory mt-1">
                        Digital VIP Pass
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] tracking-[0.24em] uppercase text-ivory/50">
                        Pass ID
                      </p>
                      <p className="font-mono text-sm text-gold-light tracking-wider tabular-nums">
                        {vipPass.passId}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 my-7">
                    <div>
                      <p className="text-[10px] tracking-[0.22em] uppercase text-ivory/50">
                        Pass Holder
                      </p>
                      <p className="font-serif text-2xl text-ivory mt-0.5">
                        {vipPass.name}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-[0.22em] uppercase text-ivory/50">
                        Appointment Mode
                      </p>
                      <p className="text-sm text-gold-light mt-1 inline-flex items-center gap-1.5">
                        {vipPass.mode === "showroom" ? (
                          <>
                            <MapPin className="w-3.5 h-3.5" /> Kota Flagship
                            Showroom
                          </>
                        ) : (
                          <>
                            <Video className="w-3.5 h-3.5" /> Private Video Call
                          </>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-[0.22em] uppercase text-ivory/50">
                        Event Month
                      </p>
                      <p className="text-sm text-ivory/90 mt-1 inline-flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-gold-light" />
                        {vipPass.eventMonth}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-[0.22em] uppercase text-ivory/50">
                        Issued On
                      </p>
                      <p className="text-sm text-ivory/90 mt-1">
                        {vipPass.issuedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gold/25">
                    <a
                      href={vipWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2.5 bg-gold hover:bg-gold-light text-espresso px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase font-medium transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.6} />
                      Confirm Slot on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setVipName(vipPass.name);
                        setVipPhone(vipPass.phone);
                        setVipMode(vipPass.mode);
                        setVipEventMonth(vipPass.eventMonth);
                        writeStorage(VIP_PASS_STORAGE_KEY, null);
                      }}
                      className="border border-ivory/30 hover:border-gold-light text-ivory px-6 py-3.5 text-[11px] tracking-[0.2em] uppercase transition-colors cursor-pointer"
                    >
                      Edit Details
                    </button>
                  </div>
                  <p className="text-[11px] text-ivory/50 mt-4">
                    Show this pass ID on WhatsApp or at our Keshavpura showroom
                    desk to activate your styling slot.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleGenerateVipPass}
                  className="border border-gold/35 bg-charcoal/85 p-7 sm:p-9 space-y-5"
                >
                  <div className="border-b border-gold/20 pb-4">
                    <p className="text-[10px] tracking-[0.26em] uppercase text-gold-light">
                      Complimentary Invitation
                    </p>
                    <h3 className="font-serif text-3xl text-ivory font-light mt-1">
                      Generate Your VIP Pass
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-ivory/65 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={vipName}
                        onChange={(e) => setVipName(e.target.value)}
                        placeholder="e.g. Priya Rajput"
                        className="w-full bg-espresso border border-gold/30 focus:border-gold-light px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/35 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-ivory/65 mb-1.5">
                        Mobile / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={vipPhone}
                        onChange={(e) => setVipPhone(e.target.value)}
                        placeholder="10-digit number"
                        className="w-full bg-espresso border border-gold/30 focus:border-gold-light px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/35 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-ivory/65 mb-1.5">
                        Preferred Consultation
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setVipMode("showroom")}
                          className={`py-2.5 px-3 border text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                            vipMode === "showroom"
                              ? "bg-gold text-espresso border-gold font-medium"
                              : "bg-espresso text-ivory/80 border-gold/30 hover:border-gold-light"
                          }`}
                        >
                          Showroom
                        </button>
                        <button
                          type="button"
                          onClick={() => setVipMode("video")}
                          className={`py-2.5 px-3 border text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                            vipMode === "video"
                              ? "bg-gold text-espresso border-gold font-medium"
                              : "bg-espresso text-ivory/80 border-gold/30 hover:border-gold-light"
                          }`}
                        >
                          Video Call
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-[0.2em] uppercase text-ivory/65 mb-1.5">
                        Wedding / Event Month
                      </label>
                      <input
                        type="month"
                        value={vipEventMonth}
                        onChange={(e) => setVipEventMonth(e.target.value)}
                        className="w-full bg-espresso border border-gold/30 focus:border-gold-light px-4 py-2.5 text-sm text-ivory outline-none"
                      />
                    </div>
                  </div>

                  {vipError && (
                    <p className="text-xs text-[#f5b7ba] bg-sindoor/40 border border-[#d8a7aa]/40 px-3 py-2">
                      {vipError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2.5 bg-gold hover:bg-gold-light text-espresso px-6 py-4 text-[11px] tracking-[0.22em] uppercase font-medium transition-colors cursor-pointer"
                  >
                    <Crown className="w-4 h-4" strokeWidth={1.6} />
                    Claim My VIP Pass
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
