# UNIQPAL — Luxury Indian Couture E-Commerce Storefront

A bold, modern full-stack e-commerce website built with **Next.js (App Router)**, **Tailwind CSS v4**, **Prisma + SQLite**, and **Razorpay Test Mode**.

## What Was Migrated From Your Legacy Pack
- **116 real products** extracted from `data/products.json` (`UPF-*` lehengas, Rajputi poshaks, couture gowns, and `UPJ-*` bridal jewellery sets) with original titles, SKUs, categories, events, colorways, buy prices, 3-day rental prices, deposits, descriptions, and image filenames.
- Brand details from `UNIQPAL FASHION` (Kota, Rajasthan flagship showroom, phone, Instagram, and couture copy).
- All product images point directly to **`/images/<filename>`** (e.g. `/images/UPF-004_model.jpg`, `/images/UPJ-001_stand.webp`).

## Adding Your Product Photos
1. Paste all your product photos into `public/images/`.
2. See [`public/images/EXPECTED_FILENAMES.txt`](public/images/EXPECTED_FILENAMES.txt) for the exact list of 232 expected primary and alternate filenames.
3. Until a photo is placed in `public/images/`, the storefront displays a styled monogrammed couture plate (no broken image icons). As soon as you paste the images in, they render automatically with hover alternate-view crossfading!

## Local Setup & Commands
```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Open **http://localhost:3000** in your browser.

## Key Routes
- `/` — Editorial Homepage with campaign hero, story chapters, and category-filtered archive
- `/collections` — Full catalog of 116 pieces with collection, occasion, shade, search, and sort filters
- `/products/[slug]` — Product Detail page with gallery switcher, Buy vs. 3-Day Rental toggle, XS–XXL size selector, and Size Guide
- Slide-over **Bag** drawer (accessible from any page)
- `/checkout` — Indian shipping address form, Razorpay Test Payment button, and Cash on Delivery (COD)
- `/orders/[id]` — Order Confirmation & live fulfillment timeline
- `/admin` — View all orders, inspect line items & addresses, and update order/payment status in SQLite

## Razorpay Test Mode Setup
Add your Test Mode API keys from the Razorpay Dashboard to `.env`:
```env
RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxxx"
RAZORPAY_KEY_SECRET="xxxxxxxxxxxxxxxxxxxx"
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxxx"
```
When these are left blank, `/checkout` automatically switches to an interactive **Razorpay Test Mode Simulator** so you can still test the full payment → verification → order confirmation → `/admin` flow end-to-end.
