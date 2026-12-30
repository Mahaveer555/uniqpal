import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isRazorpayConfigured, verifyRazorpaySignature } from "@/lib/razorpay";

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().optional(),
  simulated: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = verifySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid payment verification payload" },
        { status: 400 }
      );
    }

    const {
      orderId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      simulated,
    } = parsed.data;

    const existing = await prisma.order.findUnique({ where: { id: orderId } });
    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Order not found" },
        { status: 404 }
      );
    }

    if (isRazorpayConfigured() && !simulated) {
      const valid =
        Boolean(razorpaySignature) &&
        verifyRazorpaySignature(
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature!
        );
      if (!valid) {
        await prisma.order.update({
          where: { id: orderId },
          data: { paymentStatus: "FAILED" },
        });
        return NextResponse.json(
          { ok: false, error: "Payment signature verification failed" },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature: razorpaySignature || "test_mode_verified",
      },
      include: { items: true },
    });

    return NextResponse.json({ ok: true, order: updated });
  } catch (err) {
    console.error("POST /api/razorpay/verify error:", err);
    return NextResponse.json(
      { ok: false, error: "Payment verification failed" },
      { status: 500 }
    );
  }
}
