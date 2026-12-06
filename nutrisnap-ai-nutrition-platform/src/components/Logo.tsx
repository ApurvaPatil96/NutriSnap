export default function Logo({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative grid size-9 place-items-center rounded-2xl bg-gradient-to-br from-forest-600 to-emerald-500 shadow-[0_10px_22px_-10px_rgba(31,111,71,0.9)]">
        <svg
          viewBox="0 0 24 24"
          className="size-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 8.5h2.2l1.3-2h5l1.3 2H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" />
          <circle cx="12" cy="13.6" r="3.1" />
          <path d="M18.2 11.4h.01" />
        </svg>
        <span className="absolute -right-1 -top-1 size-3 rounded-full bg-lime-300 ring-2 ring-cream-50" />
      </span>
      {!compact && (
        <span
          className={`font-display text-lg font-700 tracking-tight ${
            light ? "text-white" : "text-forest-900"
          }`}
          style={{ fontWeight: 700 }}
        >
          Nutri<span className="text-forest-500">Snap</span>
        </span>
      )}
    </span>
  );
}
