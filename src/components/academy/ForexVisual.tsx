import { useMemo } from "react";

export function ForexVisual() {
  const candles = useMemo(() => {
    const seed = [
      28, 42, 36, 55, 48, 62, 58, 72, 65, 78, 70, 84, 76, 90, 82, 96, 88, 102,
      94, 110, 102, 118, 110, 126,
    ];
    return seed.map((h, i) => {
      const up = i % 3 !== 0;
      const body = 14 + (i % 5) * 4;
      return { h, up, body, delay: i * 0.35 };
    });
  }, []);

  const prices = ["1.0842", "+0.31%", "1.2715", "−0.18%", "1934.20", "+0.47%", "1.3608", "−0.22%"];

  return (
    <div className="absolute inset-0">
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(201,168,76,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.07) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          animation: "gridDrift 18s linear infinite",
          maskImage: "radial-gradient(ellipse at center, black 55%, transparent 100%)",
        }}
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 600 400" preserveAspectRatio="none">
        <defs>
          <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {candles.map((c, i) => {
          const x = 20 + i * 24;
          const midY = 220 - (i % 6) * 6;
          const bodyTop = midY - c.body / 2;
          return (
            <g
              key={i}
              style={{
                transformOrigin: `${x + 6}px ${bodyTop + c.body}px`,
                animation: `drawCandle 8s ease-in-out ${c.delay}s infinite`,
              }}
              filter="url(#goldGlow)"
            >
              <line x1={x + 6} y1={bodyTop - 10} x2={x + 6} y2={bodyTop + c.body + 10} stroke="#C9A84C" strokeWidth="1" opacity="0.7" />
              <rect x={x} y={bodyTop} width="12" height={c.body} fill={c.up ? "#C9A84C" : "rgba(201,168,76,0.35)"} stroke="#C9A84C" strokeWidth="0.8" rx="1" />
            </g>
          );
        })}
      </svg>
      <div
        className="pointer-events-none absolute left-0 right-0 top-1/2 h-px"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(201,168,76,0.9), transparent)",
          animation: "sweepX 6s ease-in-out infinite",
          boxShadow: "0 0 12px rgba(201,168,76,0.5)",
        }}
      />
      {prices.map((p, i) => (
        <span
          key={i}
          className="absolute font-mono text-xs"
          style={{
            left: `${10 + ((i * 13) % 75)}%`,
            top: `${20 + ((i * 23) % 60)}%`,
            color: p.includes("−") ? "rgba(231,76,60,0.85)" : "rgba(201,168,76,0.9)",
            animation: `priceFade 7s ease-in-out ${i * 0.9}s infinite`,
            textShadow: "0 0 8px rgba(201,168,76,0.3)",
          }}
        >
          {p}
        </span>
      ))}
      <div className="absolute bottom-8 left-8 right-8">
        <p className="text-xs uppercase tracking-[0.25em]" style={{ color: "rgba(201,168,76,0.7)" }}>
          Forex Academy
        </p>
        <p className="mt-2 font-display text-2xl text-foreground">
          Discipline. Precision. Patience.
        </p>
      </div>
    </div>
  );
}