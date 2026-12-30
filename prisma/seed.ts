import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

interface SeedProduct {
  sku: string;
  slug: string;
  title: string;
  collection: string;
  collectionSlug: string;
  category: string;
  event: string;
  color: string;
  buyPrice: number;
  rentPrice: number;
  deposit: number;
  stock: number;
  status: string;
  image: string;
  altImage: string | null;
  description: string;
  featured: boolean;
  preloved: boolean;
  isJewellery: boolean;
}

async function main() {
  const dataPath = path.join(__dirname, "products-data.json");
  const products: SeedProduct[] = JSON.parse(fs.readFileSync(dataPath, "utf8"));

  console.log(`Seeding ${products.length} UNIQPAL couture pieces...`);

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        slug: p.slug,
        title: p.title,
        collection: p.collection,
        collectionSlug: p.collectionSlug,
        category: p.category,
        event: p.event,
        color: p.color,
        buyPrice: p.buyPrice,
        rentPrice: p.rentPrice,
        deposit: p.deposit,
        stock: p.stock,
        status: p.status,
        image: p.image,
        altImage: p.altImage,
        description: p.description,
        featured: p.featured,
        preloved: p.preloved,
        isJewellery: p.isJewellery,
      },
      create: p,
    });
  }

  // Seed one sample order only if no orders exist yet, so /admin is immediately demonstrable.
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const sample1 = await prisma.product.findUnique({ where: { sku: "UPF-004" } });
    const sample2 = await prisma.product.findUnique({ where: { sku: "UPJ-001" } });
    if (sample1 && sample2) {
      await prisma.order.create({
        data: {
          orderNumber: "UP-2026-1001",
          customerName: "Ananya Sharma",
          customerEmail: "ananya.sharma@example.com",
          customerPhone: "9829011223",
          addressLine1: "B-42, Talwandi, Sector A",
          addressLine2: "Near City Park",
          city: "Kota",
          state: "Rajasthan",
          pincode: "324005",
          notes: "Please keep blouse sleeve alterations ready for Friday trial.",
          paymentMethod: "RAZORPAY",
          paymentStatus: "PAID",
          orderStatus: "TAILORING",
          subtotal: sample1.buyPrice + sample2.buyPrice,
          depositTotal: 0,
          shippingFee: 0,
          totalAmount: sample1.buyPrice + sample2.buyPrice,
          razorpayOrderId: "order_demo_UP20261001",
          razorpayPaymentId: "pay_demo_9f8a7c6b5d",
          items: {
            create: [
              {
                productId: sample1.id,
                sku: sample1.sku,
                title: sample1.title,
                image: sample1.image,
                size: "M",
                mode: "BUY",
                quantity: 1,
                unitPrice: sample1.buyPrice,
                deposit: 0,
                lineTotal: sample1.buyPrice,
              },
              {
                productId: sample2.id,
                sku: sample2.sku,
                title: sample2.title,
                image: sample2.image,
                size: "Free Size",
                mode: "BUY",
                quantity: 1,
                unitPrice: sample2.buyPrice,
                deposit: 0,
                lineTotal: sample2.buyPrice,
              },
            ],
          },
        },
      });
    }

    const sample3 = await prisma.product.findUnique({ where: { sku: "UPF-044" } });
    if (sample3) {
      await prisma.order.create({
        data: {
          orderNumber: "UP-2026-1002",
          customerName: "Meera Rathore",
          customerEmail: "meera.rathore@example.com",
          customerPhone: "9829044556",
          addressLine1: "14, Civil Lines, Ajmer Road",
          city: "Jaipur",
          state: "Rajasthan",
          pincode: "302006",
          paymentMethod: "COD",
          paymentStatus: "PENDING",
          orderStatus: "PLACED",
          subtotal: sample3.buyPrice,
          depositTotal: 0,
          shippingFee: 0,
          totalAmount: sample3.buyPrice,
          items: {
            create: [
              {
                productId: sample3.id,
                sku: sample3.sku,
                title: sample3.title,
                image: sample3.image,
                size: "S",
                mode: "BUY",
                quantity: 1,
                unitPrice: sample3.buyPrice,
                deposit: 0,
                lineTotal: sample3.buyPrice,
              },
            ],
          },
        },
      });
    }
  }

  console.log(`Seed complete. Total products: ${await prisma.product.count()}, orders: ${await prisma.order.count()}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
