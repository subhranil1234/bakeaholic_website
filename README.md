# Bakeaholic × Addaholic V2 — *The Art of Celebration*

**Developed by ZeroOne Tech** · Frontend Demonstration Release

An editorial-celebration React + TypeScript application for **Bakeaholic Bakery** (primary 85% brand focus) paired with its sister hangout café **Addaholic Café** (secondary 15% brand accent). Built around a shared local data store and IndexedDB media storage so both the customer-facing website and integrated administrative workspace stay synchronized in real time.

---

## 1. Quick Start & Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```

> **Windows PowerShell note:** If `npm.ps1` is restricted by execution policy, use `npm.cmd install`, `npm.cmd run dev`, and `npm.cmd run build`.

---

## 2. Architecture Overview

- **Single React + Vite + TypeScript SPA** (`bakeaholic-platform-v2`), strictly isolated from the existing Addaholic digital menu repository and counter dashboard.
- **Public Customer Routes** (`PublicLayout` + lazy-loaded `/admin/*` routes):
  - `/` — Editorial Homepage (hero, intro, featured cakes, bestsellers, occasions, Bake Your Cake intro, live showcase, storytelling, active promotions, sample testimonials, Addaholic café feature)
  - `/experience` — Magazine-inspired Brand Story, Craftsmanship, Studio Gallery & Addaholic Café Showcase
  - `/catalog` — Two branches: **Branch A (Choose Your Cake)** & **Branch B (Bake Your Cake)**
  - `/catalog/product/:id` — Product detail gallery, variant pricing, eggless/regular selector, availability guard
  - `/catalog/customise` — Multi-step **Bake Your Cake** customiser with IndexedDB reference photograph upload
  - `/bake-wall` — Digital Celebration Scrapbook with Polaroid masonry layout, lightbox & moderated customer submissions
  - `/visit` — Store address, hours, map directions, WhatsApp enquiry, pickup & delivery details
  - `/reviews` — Clearly labelled demonstration review summary & voluntary Google Business Profile links
- **Integrated Administrative Panel** (`/admin/login` and `/admin/*`):
  - Dashboard (live calculated stats + Recharts enquiry pipeline), Products CRUD + duplication, Categories CRUD + safe deletion reassignment, Customisation Options manager, Order Enquiries + Digital Order Slip + CSV Export, Derived Customer Records, Accessories manager, Addaholic Café Food Recommendations manager (15 verified menu items), Bake Wall Moderation, Website Content Editor (including Home section order & visibility), Offers manager, IndexedDB Media Library, and Business Settings + Reset Demo Data.

---

## 3. Administrative Access (Simulated Demo Auth)

1. Click **Business Login** in the public website footer (or navigate to `/admin/login`).
2. Pre-filled demonstration credentials are provided (`demo-owner@bakeaholic` / `BAKE-DEMO-2026`, or enter any non-empty demo values).
3. Click **Enter Demo Admin Dashboard**.
4. Use **View Website** in the admin header to inspect your edits on the actual customer storefront (a discreet admin bar appears only during an active demo admin session).

> **Security Limitation Notice:** Admin authentication in this phase is a **frontend demonstration only** (`localStorage` session state). It does **not** provide production security. Production authentication, Row Level Security (RLS), and server-side authorization will be wired to Supabase in the backend integration phase.

---

## 4. Shared Data & Media Storage

- **Structured Data (`localStorage`):** Persisted under `bakeaholic_platform_v2_data` via `src/services/repository.ts` (`BakeryDataRepository` interface) and managed by `useBakeryStore` (`src/stores/useBakeryStore.ts`), with cross-tab synchronization and schema versioning (`schemaVersion: 2`).
- **Uploaded Photographs (`IndexedDB`):** Managed by `src/services/mediaDb.ts` (`bakeaholic_media_v2` database). Uploaded product images, custom cake reference photos, Bake Wall uploads, and logos are compressed client-side to WebP (max 1400px, 6 MB input cap) and referenced via `idb://<id>` so `localStorage` never bloats with large base64 strings.
- **Reset Demo Data:** Available anytime inside **Admin → Business Settings → Reset Demonstration Data** (with confirmation dialog).

---

## 5. Opening Animation Note

Inspired directly by the Addaholic digital menu's `IntroAnimation` pattern (tactile logo stamp impression with concentric rings, editorial hairline rule, Caveat handwritten phrase, and upward curtain sweep with secondary accent edge), re-implemented in **Anime.js** (`src/components/animation/OpeningAnimation.tsx`) using Bakeaholic's magenta/cream palette and original logo. Plays once per browser session, supports **Skip** and `Escape`, and respects `prefers-reduced-motion: reduce`.

---

## 6. Deployment (Vercel)

`vercel.json` is configured with SPA rewrites (`"source": "/(.*)" -> "/index.html"`) so refreshing deep routes (`/catalog/customise`, `/admin/orders`, etc.) works cleanly on Vercel.

---

## 7. Remaining Production Integrations & Assets Needed

### Pending Production Services (Out of Scope for Frontend Demo)
- Supabase PostgreSQL schema & migration replacing `localBakeryRepository`
- Supabase Authentication + Role/RLS policies for admin routes
- Supabase Storage / CDN bucket replacing IndexedDB `mediaDb`
- Automated WhatsApp Business API & transactional email notifications
- Payment gateway & advance/final payment verification (handled separately)
- Live Google Business Profile API review sync

### Genuine Business Information & Assets Still Required
- Verified Bakeaholic storefront street address, opening hours, phone, email, and WhatsApp number
- Verified Google Maps embed/place link and Google Business Profile review link
- Authentic founder biography, bakery history, and genuine Bakeaholic studio/cake photographs (current images are locally generated demonstration photography)
- Verified official cake pricing, weight tiers, and delivery zone charges
