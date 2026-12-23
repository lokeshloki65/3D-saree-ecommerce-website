# KAAVYA SILKS — 3D Luxury Saree & Ethnic Couture E-Commerce Website

Interactive 3D Kanchipuram Silk Showroom & full-stack real-time E-Commerce platform built with **React 18**, **Vite 6**, **Framer Motion**, **Firebase Auth & Cloud Firestore**, **Razorpay Live Checkout**, **Cloudinary**, and **EmailJS 6-Digit OTP**.

> Looking for the signed **Android APK (`KaavyaSilks.apk`) & Mobile App source**?  
> Visit the companion App repository: **[lokeshloki65/3D-saree-ecommerce-App](https://github.com/lokeshloki65/3D-saree-ecommerce-App)**

---

## Key Features
- **Interactive 3D Flagship Showroom:** Scroll-driven 3D Kanchipuram Silk Curtain reveal, *Try the Look* live colorway runway, *Pick a Silk* 3D lookbook fan, *Curated in the Mirror* blouse & drape studio, and *Zari Light Studio*.
- **Liquid Glass Mobile Experience:** Responsive 60fps UI with fluid Liquid Glass bottom tab dock, safe-area support for all Android & iOS screens, and pure-GPU Kaavya Lotus preloader.
- **Seamless Auth & Live 6-Digit Email OTP:** 3D silk-panel flip between Log In & Sign Up, live EmailJS verification codes, and instant Firebase Auth persistence.
- **Full Boutique & Real-Time Checkout:** 82+ curated pieces across Kanchipuram Pattu, Wedding, Reception, Churidars, Kurtis, Blouses & Accessories, live colorway switching, verified 5-star reviews, `KAAVYA10` / `SILK500` coupons, Live Razorpay UPI/Cards/Netbanking + Cash on Delivery, animated Order Jeep confirmation, GST PDF invoice, and 5-stage live tracking.
- **Enterprise Staff & Operations Portals:** Role-gated **Super Admin (`/superadmin`)**, **Store Admin (`/admin`)**, **Courier Hub (`/courier`)**, **Delivery Partner (`/delivery`)**, and **QR Scanner (`/scanner`)** synced in real time via Firestore.

---

## Local Development

```bash
npm install
cp .env.example .env   # Fill in your Firebase, Razorpay, Cloudinary & EmailJS keys
npm run dev
```

---

## Deploy to Vercel (1-Click Setup)

This repository includes a production-ready [`vercel.json`](./vercel.json) with SPA rewrites (so `/admin`, `/superadmin`, `/product/*`, `/explore`, `/orders`, and `/profile` never 404) and immutable asset caching.

1. Import **`lokeshloki65/3D-saree-ecommerce-website`** on [vercel.com/new](https://vercel.com/new).
2. Keep defaults (**Framework:** `Vite`, **Build Command:** `npm run build`, **Output Directory:** `dist`).
3. Add the environment variables from [`.env.example`](./.env.example) under **Settings → Environment Variables**.
4. After deployment, add your live Vercel domain (e.g. `your-site.vercel.app`) to **Firebase Console → Authentication → Settings → Authorized domains**.

---

## Built By
**Lokesh M (`@loki.uiux`)** — Co-Founder & CTO, **[Innovation Hacks](https://innovationhacks.in)**
