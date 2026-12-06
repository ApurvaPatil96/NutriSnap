interface RingProps {
  value: number;
  goal: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
}

/** Circular progress ring used for the daily calorie goal. */
export default function CalorieRing({
  value,
  goal,
  size = 220,
  stroke = 16,
  label = "kcal",
  sublabel = "consumed today",
}: RingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  const offset = circumference * (1 - pct);

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2f8a5b" />
            <stop offset="55%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#a3e635" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(18,63,43,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="font-display text-4xl font-bold text-forest-900 tabular-nums">
          {Math.round(value).toLocaleString()}
        </span>
        <span className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-forest-500">
          {label}
        </span>
        <span className="mt-0.5 text-xs text-forest-700/60">{sublabel}</span>
      </div>
    </div>
  );
}
