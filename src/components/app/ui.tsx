"use client";

import type { VoiceState } from "@/hooks/useVoice";

export function MicIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

export function StopIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" />
    </svg>
  );
}

export function SpeakerIcon({ on, className = "h-4 w-4" }: { on: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M11 5 6 9H3v6h3l5 4z" />
      {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 5 6M21 9l-5 6" />}
    </svg>
  );
}

export function PhoneIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

/** The one big button. Shows live mic level while listening. */
export function MicButton({
  state,
  level,
  onPress,
  disabled,
  size = "lg",
  label,
}: {
  state: VoiceState;
  level: number;
  onPress: () => void;
  disabled?: boolean;
  size?: "lg" | "md";
  label: string;
}) {
  const listening = state === "listening";
  const busy = state === "processing";
  const dim = size === "lg" ? "h-[88px] w-[88px]" : "h-16 w-16";
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      aria-label={label}
      aria-pressed={listening}
      className={`group relative grid ${dim} shrink-0 place-items-center rounded-full text-white transition active:scale-95 disabled:opacity-40 ${
        listening ? "bg-danger" : busy ? "bg-ink-2" : "bg-saffron hover:bg-saffron-2"
      } shadow-[0_14px_40px_-12px_rgba(212,105,26,0.75)]`}
    >
      {listening && (
        <>
          <span className="absolute inset-0 rounded-full bg-danger/40" style={{ transform: `scale(${1 + level * 0.55})`, transition: "transform 90ms linear" }} />
          <span className="ripple absolute inset-0 rounded-full bg-danger/30" />
        </>
      )}
      {!listening && !busy && state !== "speaking" && <span className="ripple absolute inset-0 rounded-full bg-saffron/40" />}
      <span className="relative">
        {listening ? <StopIcon className={size === "lg" ? "h-7 w-7" : "h-5 w-5"} /> : busy ? <Dots /> : <MicIcon className={size === "lg" ? "h-9 w-9" : "h-6 w-6"} />}
      </span>
    </button>
  );
}

export function Dots() {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-2 w-2 rounded-full bg-white" style={{ animation: `wave 0.9s ${i * 0.15}s ease-in-out infinite` }} />
      ))}
    </span>
  );
}

/** Speaking indicator: little bars. */
export function SpeakingBars({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex h-4 items-end gap-[3px] ${className}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="w-[3px] origin-bottom rounded-full bg-current" style={{ height: "100%", animation: `wave 0.8s ${i * 0.12}s ease-in-out infinite` }} />
      ))}
    </span>
  );
}

export function ProgressRing({ done, total, size = 52, tone = "saffron" }: { done: number; total: number; size?: number; tone?: "saffron" | "ok" | "danger" }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const color = tone === "ok" ? "#2c6a4d" : tone === "danger" ? "#b42d24" : "#d4691a";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label={`${done} of ${total} visits`} role="img">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ece7dc" strokeWidth="5" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - done / total)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset 700ms cubic-bezier(.22,1,.36,1)" }}
      />
      <text x="50%" y="53%" dominantBaseline="middle" textAnchor="middle" fontSize={size * 0.27} fill="#1b1e33" fontWeight="600">
        {done}/{total}
      </text>
    </svg>
  );
}
