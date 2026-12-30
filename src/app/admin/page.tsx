import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { AdminOrdersClient } from "@/components/AdminOrdersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Orders — UNIQPAL Atelier OS",
  description: "Manage UNIQPAL couture orders, payments, and fulfillment status.",
};

export default async function AdminPage() {
  const [orders, totalProducts] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count(),
  ]);

  const serializedOrders = orders.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  }));

  return (
    <AdminOrdersClient
      initialOrders={serializedOrders}
      totalProducts={totalProducts}
    />
  );
}
