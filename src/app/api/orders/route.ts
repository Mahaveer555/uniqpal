import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateShippingFee } from "@/lib/format";

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required"),
  customerEmail: z.string().trim().email("Valid email is required"),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{10,15}$/, "Valid 10-digit mobile number is required"),
  addressLine1: z.string().trim().min(5, "Street address is required"),
  addressLine2: z.string().trim().optional().nullable(),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit Indian PIN code"),
  notes: z.string().trim().max(500).optional().nullable(),
  paymentMethod: z.enum(["COD", "RAZORPAY"]).default("COD"),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.string().min(1),
        mode: z.enum(["BUY", "RENT"]).default("BUY"),
        quantity: z.number().int().min(1).max(10),
      })
    )
    .min(1, "Your bag is empty"),
});

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const tail = Date.now().toString().slice(-3);
  return `UP-${year}-${suffix}${tail}`;
}

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ ok: true, orders });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to load orders" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = createOrderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid order details",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotal = 0;
    let depositTotal = 0;
    const orderItemsData: {
      productId: string;
      sku: string;
      title: string;
      image: string;
      size: string;
      mode: string;
      quantity: number;
      unitPrice: number;
      deposit: number;
      lineTotal: number;
    }[] = [];

    for (const item of data.items) {
      const prod = productMap.get(item.productId);
      if (!prod) {
        return NextResponse.json(
          { ok: false, error: "One or more items in your bag are unavailable" },
          { status: 400 }
        );
      }
      const isRent = item.mode === "RENT";
      const unitPrice = isRent ? prod.rentPrice : prod.buyPrice;
      const deposit = isRent ? prod.deposit : 0;
      const lineTotal = unitPrice * item.quantity;

      subtotal += lineTotal;
      depositTotal += deposit * item.quantity;

      orderItemsData.push({
        productId: prod.id,
        sku: prod.sku,
        title: prod.title,
        image: prod.image,
        size: item.size,
        mode: item.mode,
        quantity: item.quantity,
        unitPrice,
        deposit,
        lineTotal,
      });
    }

    const shippingFee = calculateShippingFee(subtotal);
    const totalAmount = subtotal + depositTotal + shippingFee;

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2 || null,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        notes: data.notes || null,
        paymentMethod: data.paymentMethod,
        paymentStatus: "PENDING",
        orderStatus: "PLACED",
        subtotal,
        depositTotal,
        shippingFee,
        totalAmount,
        items: {
          create: orderItemsData,
        },
      },
      include: { items: true },
    });

    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { ok: false, error: "Could not place order" },
      { status: 500 }
    );
  }
}
