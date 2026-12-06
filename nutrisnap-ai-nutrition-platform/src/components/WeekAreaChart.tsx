"use client";

import { useState } from "react";

export interface WeekPoint {
  day: string;
  label: string;
  calories: number;
}

/** Smooth SVG area chart for the weekly calorie trend. */
export default function WeekAreaChart({
  data,
  goal,
  height = 260,
}: {
  data: WeekPoint[];
  goal: number;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="grid h-56 place-items-center rounded-2xl border border-dashed border-forest-200 bg-cream-100/60 text-sm text-forest-700/70">
        No data yet — log a meal to see your weekly trend.
      </div>
    );
  }

  const width = 680;
  const padX = 34;
  const padTop = 24;
  const padBottom = 38;
  const max = Math.max(goal * 1.15, ...data.map((d) => d.calories), 1);
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const x = (i: number) =>
    padX + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => padTop + innerH - (v / max) * innerH;

  const points = data.map((d, i) => [x(i), y(d.calories)] as const);

  const linePath = points.reduce((acc, [px, py], i) => {
    if (i === 0) return `M ${px} ${py}`;
    const [prevX, prevY] = points[i - 1];
    const cx = (prevX + px) / 2;
    return `${acc} C ${cx} ${prevY}, ${cx} ${py}, ${px} ${py}`;
  }, "");

  const areaPath = `${linePath} L ${x(data.length - 1)} ${padTop + innerH} L ${x(0)} ${
    padTop + innerH
  } Z`;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Weekly calorie chart"
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="lineStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1f6f47" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>

        {/* grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line
              x1={padX}
              x2={width - padX}
              y1={padTop + innerH * t}
              y2={padTop + innerH * t}
              stroke="rgba(18,63,43,0.08)"
              strokeDasharray="4 6"
            />
            <text
              x={padX - 8}
              y={padTop + innerH * t + 4}
              textAnchor="end"
              className="fill-forest-700/50 text-[11px]"
            >
              {Math.round(max * (1 - t))}
            </text>
          </g>
        ))}

        {/* goal line */}
        <line
          x1={padX}
          x2={width - padX}
          y1={y(goal)}
          y2={y(goal)}
          stroke="#1f6f47"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="8 6"
        />
        <text x={width - padX} y={y(goal) - 8} textAnchor="end" className="fill-forest-700/70 text-[11px]">
          goal {goal.toLocaleString()} kcal
        </text>

        <path d={areaPath} fill="url(#areaFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="url(#lineStroke)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {points.map(([px, py], i) => (
          <g key={data[i].day}>
            <circle
              cx={px}
              cy={py}
              r={hover === i ? 8 : 5.5}
              fill="#fff"
              stroke="#1f6f47"
              strokeWidth="3"
              className="transition-all duration-200"
            />
            <rect
              x={px - innerW / (data.length * 2 || 1)}
              y={padTop}
              width={innerW / (data.length || 1)}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
            />
            <text
              x={px}
              y={height - 14}
              textAnchor="middle"
              className="fill-forest-700/70 text-[11.5px]"
            >
              {data[i].label}
            </text>
            {hover === i && (
              <g>
                <rect
                  x={Math.min(Math.max(px - 44, 4), width - 92)}
                  y={py - 46}
                  width="88"
                  height="30"
                  rx="9"
                  fill="#123f2b"
                />
                <text
                  x={Math.min(Math.max(px - 44, 4), width - 92) + 44}
                  y={py - 27}
                  textAnchor="middle"
                  className="fill-white text-[12px] font-semibold"
                >
                  {Math.round(data[i].calories).toLocaleString()} kcal
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
