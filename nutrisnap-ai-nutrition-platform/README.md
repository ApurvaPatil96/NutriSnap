# NutriSnap 🥗 — AI-Based Food Recognition & Nutrition Estimator

> **Snap It. Track It. Eat Smart.**
> Snap Your Food. Discover Your Nutrition.

NutriSnap is a final-year BCA individual project. Upload (or capture) a photo of
your meal, the AI recognises the food, and the app estimates **calories,
protein, carbohydrates and fats** for any portion size you choose. Every
analysed meal can be saved to a **food diary** (breakfast / lunch / dinner /
snacks) and rolled up into a **dashboard** with daily and weekly charts.

---

## ✨ Features

| Area | What it does |
| --- | --- |
| **Home** | Hero, project description, key features, how-it-works and CTAs |
| **Food Scanner** | Drag & drop / browse / camera upload, live image preview, *Analyze Food* button, predicted food name + **confidence score** + alternative matches |
| **Nutrition Results** | Calories, protein, carbs and fat cards; portion presets + gram slider that **recalculates every value instantly** |
| **Food Diary** | Save meals into breakfast / lunch / dinner / snacks, view by day, delete entries, daily nutrition totals |
| **Dashboard** | Total daily calories (goal ring), protein / carbs / fats, **daily** macro bars + **weekly** trend chart, recent entries, streak and most-logged foods |

## 🧠 How the AI recognition works

`src/lib/classifier.ts` implements a lightweight, self-contained image
classifier (nearest-centroid on visual features):

1. `sharp` (the Pillow equivalent in this stack) decodes the upload, rotates it
   upright and crops the **central region of interest** — that is where the
   plate normally sits.
2. Only **food-like pixels** are kept (vivid and reasonably bright), so plates,
   cutlery, shadows and table tops stop dominating the result.
3. A **vividness-weighted k-means** pass over those pixels yields the dominant
   colours, plus mean saturation, mean brightness, an **edge-energy texture**
   descriptor and a **colour-diversity** measure.
4. The signature is compared with the reference signature of all 65 foods using
   a weighted distance over **hue, RGB, saturation, brightness, texture and
   diversity**.
5. The closest food becomes the prediction; its distance (plus the gap to the
   runner-up) is converted into a **confidence score**, and the next three
   closest foods are returned as alternatives.

Reference signatures come from two places:

* `src/lib/measured-signatures.json` — averages computed from real photographs
  of the food (the small "training set"). Rebuild it any time with
  `npx tsx scripts/build-signatures.mts`.
* the hand-written dominant colour palette stored next to every food in
  `src/lib/foods.ts`, calibrated into photo colour space by the classifier.

`scripts/harness.mts` is the offline evaluation tool used while tuning
(`npx tsx scripts/harness.mts photo1.jpg photo2.jpg …`).

The interface (`analyzeImageBuffer()`) mirrors what a CNN would expose, so the
classifier can later be swapped for a MobileNet / Food-101 model without
touching the UI.

## 🗄️ Reference food database

60+ foods (fruits, vegetables, grains, proteins, dairy, Indian dishes, desserts,
snacks, beverages) with **macro values per 100 g** adapted from USDA FoodData
Central, a typical serving size, and the visual signature above. The table is
seeded automatically into PostgreSQL on first request — all nutrition numbers
shown in the UI are read from that database.

## 🛠 Tech stack

| Layer | Implementation |
| --- | --- |
| Frontend | React 19 + Next.js (App Router), Tailwind CSS 4, TypeScript |
| Backend | Next.js route handlers (`src/app/api/**`) — the Flask equivalent |
| AI / image processing | `sharp` (image decoding + feature extraction), nearest-neighbour classifier |
| Database | PostgreSQL + Drizzle ORM (`src/db/schema.ts`) |
| Charts | Hand-rolled responsive SVG charts (`CalorieRing`, `WeekAreaChart`, `MacroBars`) — the Chart.js equivalent |

> The brief suggested Flask + SQLite + Pillow + Chart.js. This workspace runs a
> managed **Next.js + PostgreSQL** runtime, so the same responsibilities are
> mapped 1:1: Flask routes → Next route handlers, Pillow → sharp, SQLite →
> PostgreSQL/Drizzle, Chart.js → SVG chart components. The project structure,
> features and behaviour are unchanged.

## 🚀 Run it locally

```bash
# 1. install dependencies
npm install

# 2. point at a PostgreSQL database
echo "DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db" > .env

# 3. create the tables (foods + diary_entries)
npx drizzle-kit push

# 4. start the dev server
npm run dev
# → http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

No environment secrets are required — the food database is seeded from code on
first use.

## 📁 Project structure

```
src/
├── app/
│   ├── page.tsx                 # Home (hero, features, how it works, CTA)
│   ├── scan/page.tsx            # Food scanner + nutrition results + portion control
│   ├── diary/page.tsx           # Food diary (save / view / delete, daily totals)
│   ├── dashboard/page.tsx       # Dashboard (KPIs, daily + weekly charts, recent meals)
│   └── api/
│       ├── analyze/route.ts     # POST image → prediction + confidence + nutrition
│       ├── foods/route.ts       # GET reference food database
│       ├── diary/route.ts       # GET list · POST save entry
│       ├── diary/[id]/route.ts  # DELETE entry
│       ├── stats/route.ts       # GET dashboard aggregates
│       └── health/route.ts      # healthcheck
├── components/                  # Navbar, Footer, charts, cards, reveal animations
├── db/                          # Drizzle client + schema
└── lib/                         # foods dataset, classifier, nutrition maths, seeding
```

## ⚠️ Notes

Nutrition values are **estimates** for a student project and are not medical
advice. Recognition accuracy depends on photo quality, lighting and how common
the dish is — the manual search on the scanner page lets you correct any miss.
