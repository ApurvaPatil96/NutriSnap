import Link from "next/link";
import Reveal from "@/components/Reveal";
import { IMAGES } from "@/lib/images";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6">
        <path d="M4 8.5h2.2l1.3-2h5l1.3 2H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" />
        <circle cx="12" cy="13.6" r="3.1" />
      </svg>
    ),
    title: "AI Food Recognition",
    text: "Upload a plate photo and NutriSnap identifies the dish, returning the predicted food name with a confidence score and close alternatives.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6">
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
        <circle cx="12" cy="12" r="5" />
      </svg>
    ),
    title: "Instant Nutrition Estimate",
    text: "Calories, protein, carbohydrates and fats are pulled from a curated reference food database the moment your image is analysed.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6">
        <path d="M4 7h16M4 12h10M4 17h7" />
        <circle cx="18" cy="15" r="3" />
      </svg>
    ),
    title: "Smart Portion Control",
    text: "Pick a portion size with presets or the gram slider — every macro value recalculates instantly to match what you actually ate.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6">
        <rect x="4" y="5" width="16" height="16" rx="3" />
        <path d="M8 3v4M16 3v4M8 12h8M8 16h5" />
      </svg>
    ),
    title: "Food Diary",
    text: "Save analysed meals under breakfast, lunch, dinner or snacks, review past days and delete entries with a single tap.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6">
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </svg>
    ),
    title: "Progress Dashboard",
    text: "Daily calorie ring, macro split, weekly trend charts and your most recent meals — all updating automatically as you log food.",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6">
        <path d="M12 21s-7-4.6-7-10a4.5 4.5 0 0 1 7-3.7A4.5 4.5 0 0 1 19 11c0 5.4-7 10-7 10Z" />
      </svg>
    ),
    title: "Wellness First",
    text: "A calm, private tracker with no accounts, no payments and no data sharing — just clean insight into what you eat.",
  },
];

const STEPS = [
  {
    title: "Snap or upload a photo",
    text: "Drag & drop a picture of your meal or capture one from your phone camera. JPG, PNG and WEBP are supported.",
    image: IMAGES.snapshot,
  },
  {
    title: "Let the AI recognise it",
    text: "The classifier extracts colour, saturation and texture features from the plate region and matches them against the food database.",
    image: IMAGES.poke,
  },
  {
    title: "Tune the portion & save",
    text: "Adjust the portion size, watch the macros update live, then save the meal to your diary and dashboard.",
    image: IMAGES.breakfast,
  },
];

export default function HomePage() {
  return (
    <>
      {/* ------------------------------------------------------------- hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -left-40 top-10 size-[30rem] rounded-full bg-forest-200/40 blur-3xl animate-blob"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-32 top-64 size-[26rem] rounded-full bg-emerald-200/40 blur-3xl animate-blob"
          style={{ animationDelay: "-6s" }}
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pb-28 lg:pt-20">
          <div className="animate-fade-up">
            <span className="eyebrow">
              <span className="size-1.5 rounded-full bg-forest-500" />
              AI-based food recognition
            </span>

            <h1 className="mt-6 text-[clamp(2.4rem,6vw,4.1rem)] font-extrabold leading-[1.03] text-forest-900">
              Snap Your Food.
              <br />
              <span className="bg-gradient-to-r from-forest-600 via-emerald-500 to-lime-500 bg-clip-text text-transparent">
                Discover Your Nutrition.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-forest-800/80 sm:text-lg">
              NutriSnap is a final-year BCA project that turns one photo of
              your plate into calories, protein, carbohydrates and fat — then
              keeps your whole day organised in a simple food diary and
              dashboard.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/scan" className="btn-primary text-base">
                Get Started
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link href="/dashboard" className="btn-ghost">
                View Dashboard
              </Link>
            </div>

            <p className="mt-5 text-sm font-semibold tracking-wide text-forest-600">
              Snap It. Track It. Eat Smart.
            </p>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {[
                { k: "60+", v: "reference foods" },
                { k: "4", v: "macros tracked" },
                { k: "<2s", v: "per analysis" },
              ].map((stat) => (
                <div key={stat.k} className="card px-4 py-4 text-center">
                  <dt className="font-display text-2xl font-bold text-forest-700">
                    {stat.k}
                  </dt>
                  <dd className="mt-1 text-xs text-forest-700/70">{stat.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-fade-up" style={{ animationDelay: "180ms" }}>
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/60 shadow-soft">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMAGES.hero}
                alt="Colourful healthy salad bowl photographed from above"
                className="h-[26rem] w-full object-cover sm:h-[32rem]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950/45 via-transparent to-transparent" />
            </div>

            <div className="absolute -left-4 top-8 hidden animate-float rounded-2xl border border-white/70 bg-white/90 p-4 shadow-soft backdrop-blur sm:block">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest-500">
                Recognised
              </p>
              <p className="mt-1 flex items-center gap-2 font-display text-base font-bold text-forest-900">
                <span aria-hidden="true">🥗</span> Fresh Salad
              </p>
              <p className="mt-2 text-xs text-forest-700">confidence</p>
              <div className="mt-1.5 h-2 w-40 overflow-hidden rounded-full bg-forest-100">
                <div className="h-full w-[91%] rounded-full bg-gradient-to-r from-forest-500 to-emerald-400" />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-forest-700">91% match</p>
            </div>

            <div
              className="absolute -bottom-6 right-2 hidden animate-float rounded-2xl border border-white/70 bg-white/90 p-4 shadow-soft backdrop-blur sm:block"
              style={{ animationDelay: "-3s" }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest-500">
                Estimated energy
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-forest-800">
                200 <span className="text-base font-semibold text-forest-500">kcal</span>
              </p>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center text-xs text-forest-700">
                <span>
                  <strong className="block text-sm text-forest-900">5g</strong>P
                </span>
                <span>
                  <strong className="block text-sm text-forest-900">16g</strong>C
                </span>
                <span>
                  <strong className="block text-sm text-forest-900">12g</strong>F
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- features */}
      <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Key features</span>
            <h2 className="mt-5 text-[clamp(1.9rem,4vw,2.8rem)] font-bold text-forest-900">
              Everything you need to eat smarter
            </h2>
            <p className="mt-4 text-forest-800/75">
              A focused set of tools: recognise, estimate, portion, log and
              review. No accounts, no clutter.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 70}>
              <article className="card card-hover group h-full p-7">
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-forest-600 to-emerald-500 text-white shadow-[0_12px_24px_-12px_rgba(31,111,71,0.9)] transition-transform duration-300 group-hover:scale-110">
                  {feature.icon}
                </span>
                <h3 className="mt-5 text-lg font-bold text-forest-900">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-forest-800/75">
                  {feature.text}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------- how it works */}
      <section className="relative mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2.5rem] bg-forest-900 p-8 text-white sm:p-12">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-emerald-300">
                How it works
              </span>
              <h2 className="mt-5 text-[clamp(1.9rem,4vw,2.7rem)] font-bold leading-tight">
                Three steps from photo to insight
              </h2>
              <p className="mt-4 text-forest-100/80">
                The pipeline is deliberately simple: image processing on the
                server, matching against a reference food database, and clean
                nutrition maths for whatever portion you choose.
              </p>
              <Link
                href="/scan"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-forest-900 transition-transform hover:-translate-y-0.5"
              >
                Try the scanner
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </Reveal>

            <ol className="space-y-5">
              {STEPS.map((step, index) => (
                <Reveal key={step.title} delay={index * 90}>
                  <li className="flex items-center gap-5 rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur transition-colors hover:bg-white/10">
                    <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={step.image}
                        alt={step.title}
                        className="absolute inset-0 size-full object-cover"
                      />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-300">
                        Step {index + 1}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold">{step.title}</h3>
                      <p className="mt-1 text-sm text-forest-100/75">{step.text}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- nutrition */}
      <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <div className="relative">
              <div className="overflow-hidden rounded-[2.5rem] shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IMAGES.smoothie}
                  alt="Smoothie bowl with fresh fruit"
                  className="h-[22rem] w-full object-cover sm:h-[26rem]"
                />
              </div>
              <div className="absolute -bottom-6 left-6 right-6 rounded-3xl border border-white/70 bg-white/95 p-5 shadow-soft backdrop-blur">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest-500">
                  Portion 250 g · Berry Smoothie
                </p>
                <div className="mt-3 grid grid-cols-4 gap-3 text-center">
                  {[
                    { v: "150", l: "kcal", c: "text-forest-700" },
                    { v: "3.8g", l: "Protein", c: "text-emerald-600" },
                    { v: "32.5g", l: "Carbs", c: "text-lime-600" },
                    { v: "1.5g", l: "Fat", c: "text-amber-600" },
                  ].map((m) => (
                    <div key={m.l} className="rounded-2xl bg-cream-100 px-2 py-3">
                      <p className={`font-display text-lg font-bold ${m.c}`}>{m.v}</p>
                      <p className="text-[11px] text-forest-700/70">{m.l}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <span className="eyebrow">Nutrition results</span>
            <h2 className="mt-5 text-[clamp(1.9rem,4vw,2.7rem)] font-bold text-forest-900">
              Macros that follow your portion, not the other way round
            </h2>
            <p className="mt-4 leading-relaxed text-forest-800/75">
              Every food in the database stores its values per 100 g. Choose a
              portion and NutriSnap scales calories, protein, carbohydrates and
              fat instantly — then logs the exact numbers you saw.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                "Portion presets plus a precise gram slider",
                "Confidence score and alternative matches for every photo",
                "Daily totals roll up automatically into the dashboard",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-forest-800">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-forest-100 text-forest-700">
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------------------- cta */}
      <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-forest-700 via-forest-600 to-emerald-500 px-8 py-16 text-center text-white sm:px-16">
            <div className="pointer-events-none absolute -left-16 -top-16 size-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-24 -right-10 size-72 rounded-full bg-lime-300/20 blur-2xl" aria-hidden="true" />
            <h2 className="relative font-display text-[clamp(1.9rem,4.5vw,3rem)] font-extrabold leading-tight">
              Your next meal is one photo away
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-forest-50/85">
              Start tracking in seconds — no sign-up, no setup. Upload a photo
              and let NutriSnap do the maths.
            </p>
            <div className="relative mt-9 flex flex-wrap justify-center gap-3">
              <Link
                href="/scan"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-forest-800 transition-transform hover:-translate-y-0.5"
              >
                Get Started
              </Link>
              <Link
                href="/diary"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                Open Food Diary
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
