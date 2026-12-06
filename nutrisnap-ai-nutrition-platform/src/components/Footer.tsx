import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden bg-forest-900 text-forest-100">
      <div
        className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-forest-600/40 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 right-0 size-96 rounded-full bg-emerald-500/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-forest-200">
            Snap It. Track It. Eat Smart. NutriSnap turns a single photo of
            your plate into calories, protein, carbohydrates and fat — then
            keeps your whole day in a simple food diary.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-forest-700 bg-forest-800/60 px-4 py-2 text-xs text-forest-200">
            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
            AI food recognition · reference nutrition database
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-emerald-300">
            Explore
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            {[
              { href: "/", label: "Home" },
              { href: "/scan", label: "Food Scanner" },
              { href: "/diary", label: "Food Diary" },
              { href: "/dashboard", label: "Dashboard" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-forest-200 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-emerald-300">
            Project
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-forest-200">
            <li>BCA final-year individual project</li>
            <li>AI food image classification</li>
            <li>Nutrition estimation per portion</li>
            <li>Food diary &amp; progress dashboard</li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-forest-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-forest-300 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} NutriSnap. Built for learning &amp; wellness.</p>
          <p>Estimates are indicative — not a substitute for medical advice.</p>
        </div>
      </div>
    </footer>
  );
}
