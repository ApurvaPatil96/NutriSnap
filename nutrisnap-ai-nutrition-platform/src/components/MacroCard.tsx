interface MacroCardProps {
  label: string;
  value: string | number;
  unit?: string;
  emoji: string;
  hint?: string;
  accent: string;
  soft: string;
}

/** Rounded nutrition card used on the scanner, diary and dashboard. */
export default function MacroCard({
  label,
  value,
  unit,
  emoji,
  hint,
  accent,
  soft,
}: MacroCardProps) {
  return (
    <div className="card card-hover relative overflow-hidden p-5">
      <span
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ background: accent }}
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-forest-600">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-forest-900">
            {value}
            {unit ? (
              <span className="ml-1 text-sm font-semibold text-forest-500">{unit}</span>
            ) : null}
          </p>
          {hint ? <p className="mt-1.5 text-xs text-forest-700/70">{hint}</p> : null}
        </div>
        <span
          className="grid size-11 shrink-0 place-items-center rounded-2xl text-xl"
          style={{ background: soft }}
          aria-hidden="true"
        >
          {emoji}
        </span>
      </div>
    </div>
  );
}
