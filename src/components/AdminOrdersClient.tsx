"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  ExternalLink,
  Check,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import type { OrderDTO } from "@/lib/types";
import {
  ORDER_STATUSES,
  ORDER_STATUS_META,
  formatDate,
  formatINR,
} from "@/lib/format";

interface AdminOrdersClientProps {
  initialOrders: OrderDTO[];
  totalProducts: number;
}

export function AdminOrdersClient({
  initialOrders,
  totalProducts,
}: AdminOrdersClientProps) {
  const [orders, setOrders] = useState<OrderDTO[]>(initialOrders);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(
    initialOrders[0]?.id || null
  );
  const [refreshing, setRefreshing] = useState(false);

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.orderStatus !== "CANCELLED");
    const revenue = active.reduce((s, o) => s + o.totalAmount, 0);
    const pending = orders.filter(
      (o) => o.orderStatus === "PLACED" || o.orderStatus === "CONFIRMED"
    ).length;
    const paid = orders.filter((o) => o.paymentStatus === "PAID").length;
    return { total: orders.length, revenue, pending, paid };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filterStatus !== "ALL" && o.orderStatus !== filterStatus) return false;
      if (q) {
        const hay = `${o.orderNumber} ${o.customerName} ${o.customerPhone} ${o.city} ${o.items
          .map((i) => `${i.sku} ${i.title}`)
          .join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, filterStatus, search]);

  const refreshOrders = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrders(data.orders);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (
    orderId: string,
    field: "orderStatus" | "paymentStatus",
    value: string
  ) => {
    setSavingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order : o))
        );
        setSavedId(orderId);
        setTimeout(() => setSavedId((c) => (c === orderId ? null : c)), 1800);
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-parchment pb-6">
        <div>
          <p className="text-[11px] tracking-[0.28em] uppercase text-gold-deep">
            UNIQPAL Atelier OS
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-espresso font-light mt-1">
            Orders &amp; Fulfillment
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={refreshOrders}
            disabled={refreshing}
            className="inline-flex items-center gap-2 border border-parchment hover:border-gold bg-ivory px-4 py-2.5 text-[11px] tracking-[0.18em] uppercase text-espresso transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 bg-espresso text-ivory px-5 py-2.5 text-[11px] tracking-[0.18em] uppercase hover:bg-charcoal transition-colors"
          >
            Storefront
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Orders", value: stats.total, sub: `${stats.paid} paid online` },
          {
            label: "Order Volume",
            value: formatINR(stats.revenue),
            sub: "Excl. cancelled orders",
          },
          {
            label: "Awaiting Dispatch",
            value: stats.pending,
            sub: "Placed & confirmed",
          },
          {
            label: "Live Catalog SKUs",
            value: totalProducts,
            sub: "Live in Postgres",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="border border-parchment bg-cream/60 p-5"
          >
            <p className="text-[10px] tracking-[0.2em] uppercase text-muted">
              {kpi.label}
            </p>
            <p className="font-serif text-3xl sm:text-4xl text-espresso mt-1 tabular-nums">
              {kpi.value}
            </p>
            <p className="text-[11px] text-umber mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-cream/40 border border-parchment p-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, phone, SKU..."
            className="w-full bg-ivory border border-parchment pl-9 pr-3 py-2 text-sm text-espresso focus:border-gold outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["ALL", ...ORDER_STATUSES].map((st) => {
            const active = filterStatus === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase border transition-colors cursor-pointer ${
                  active
                    ? "bg-espresso text-ivory border-espresso"
                    : "bg-ivory text-umber border-parchment hover:border-gold"
                }`}
              >
                {st === "ALL" ? "All" : st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="border border-parchment bg-cream/40 py-16 text-center text-umber text-sm">
            No orders match your current filter.
          </div>
        ) : (
          filtered.map((order) => {
            const meta =
              ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.PLACED;
            const expanded = expandedId === order.id;

            return (
              <div
                key={order.id}
                className="border border-parchment bg-ivory transition-colors hover:border-gold/70"
              >
                {/* Row Summary */}
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-semibold text-espresso">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-[10px] tracking-[0.18em] uppercase border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[10px] tracking-[0.16em] uppercase text-muted border border-parchment px-2 py-0.5 bg-cream/50">
                        {order.paymentMethod}
                      </span>
                    </div>
                    <p className="text-sm text-espresso">
                      <strong className="font-medium">
                        {order.customerName}
                      </strong>{" "}
                      <span className="text-muted">
                        · {order.city}, {order.state} · {order.customerPhone}
                      </span>
                    </p>
                    <p className="text-[11px] text-muted">
                      {formatDate(order.createdAt)} · {order.items.length}{" "}
                      {order.items.length === 1 ? "item" : "items"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-left lg:text-right mr-2">
                      <p className="font-serif text-2xl text-espresso tabular-nums leading-none">
                        {formatINR(order.totalAmount)}
                      </p>
                      <p className="text-[10px] tracking-[0.14em] uppercase text-muted mt-1">
                        Payment: {order.paymentStatus}
                      </p>
                    </div>

                    {/* Status Selector */}
                    <select
                      aria-label={`Order status for ${order.orderNumber}`}
                      value={order.orderStatus}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(
                          order.id,
                          "orderStatus",
                          e.target.value
                        )
                      }
                      className="bg-cream border border-parchment px-3 py-2 text-xs text-espresso focus:border-gold outline-none cursor-pointer"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {ORDER_STATUS_META[st].label}
                        </option>
                      ))}
                    </select>

                    {/* Payment Status Selector */}
                    <select
                      aria-label={`Payment status for ${order.orderNumber}`}
                      value={order.paymentStatus}
                      disabled={savingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(
                          order.id,
                          "paymentStatus",
                          e.target.value
                        )
                      }
                      className="bg-ivory border border-parchment px-2.5 py-2 text-xs text-umber focus:border-gold outline-none cursor-pointer"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="PAID">PAID</option>
                      <option value="FAILED">FAILED</option>
                    </select>

                    {savedId === order.id && (
                      <span className="inline-flex items-center gap-1 text-[10px] tracking-[0.16em] uppercase text-emerald-deep">
                        <Check className="w-3.5 h-3.5" />
                        Saved
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(expanded ? null : order.id)
                      }
                      aria-label="Toggle order details"
                      className="p-2 border border-parchment hover:border-gold text-espresso cursor-pointer"
                    >
                      {expanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {expanded && (
                  <div className="border-t border-parchment bg-cream/40 p-5 grid grid-cols-1 md:grid-cols-12 gap-6 text-sm">
                    <div className="md:col-span-7 space-y-2.5">
                      <p className="text-[10px] tracking-[0.2em] uppercase text-gold-deep">
                        Line Items
                      </p>
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 border-b border-parchment/70 pb-2 last:border-b-0"
                        >
                          <div>
                            <p className="font-medium text-espresso">
                              {item.title}
                            </p>
                            <p className="text-xs text-muted">
                              {item.sku} · Size {item.size} ·{" "}
                              {item.mode === "RENT" ? "3-Day Rental" : "Buy"} ·
                              Qty {item.quantity}
                            </p>
                          </div>
                          <span className="tabular-nums text-espresso font-medium shrink-0">
                            {formatINR(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="md:col-span-5 space-y-2 text-xs text-umber">
                      <p className="text-[10px] tracking-[0.2em] uppercase text-gold-deep">
                        Shipping &amp; Notes
                      </p>
                      <p>
                        {order.addressLine1}
                        {order.addressLine2 ? `, ${order.addressLine2}` : ""}
                      </p>
                      <p>
                        {order.city}, {order.state} — {order.pincode}
                      </p>
                      <p>{order.customerEmail}</p>
                      {order.razorpayPaymentId && (
                        <p className="font-mono text-[11px] text-muted pt-1">
                          Razorpay ID: {order.razorpayPaymentId}
                        </p>
                      )}
                      {order.notes && (
                        <p className="italic text-espresso pt-1">
                          &ldquo;{order.notes}&rdquo;
                        </p>
                      )}
                      <div className="pt-3">
                        <Link
                          href={`/orders/${order.id}`}
                          className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase text-espresso hover:text-gold-deep underline underline-offset-4"
                        >
                          Open Customer Receipt
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
