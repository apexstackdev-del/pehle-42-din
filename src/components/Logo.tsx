export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  // Forty-two days as a ring of small marks, one filled for today.
  const marks = Array.from({ length: 42 });
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="#25275C" />
      {marks.map((_, i) => {
        const a = (i / 42) * Math.PI * 2 - Math.PI / 2;
        const r1 = 13.2;
        const r2 = i % 7 === 0 ? 16.6 : 15.4;
        return (
          <line
            key={i}
            x1={(20 + Math.cos(a) * r1).toFixed(2)}
            y1={(20 + Math.sin(a) * r1).toFixed(2)}
            x2={(20 + Math.cos(a) * r2).toFixed(2)}
            y2={(20 + Math.sin(a) * r2).toFixed(2)}
            stroke={i < 7 ? "#E8A317" : "#F8EEDB"}
            strokeOpacity={i < 7 ? 1 : 0.42}
            strokeWidth={i % 7 === 0 ? 1.3 : 0.8}
            strokeLinecap="round"
          />
        );
      })}
      <text x="20" y="24.2" textAnchor="middle" fontFamily="Georgia, serif" fontSize="11.5" fill="#F8EEDB" fontStyle="italic">
        42
      </text>
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={`flex flex-col leading-none ${light ? "text-white" : "text-ink"}`}>
        <span className="font-serif text-[20px]">Pehle 42 Din</span>
        <span className={`text-[12px] font-medium ${light ? "text-white/70" : "text-saffron-2"}`}>पहले 42 दिन</span>
      </span>
    </span>
  );
}
