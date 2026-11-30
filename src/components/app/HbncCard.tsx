"use client";

import { FIELDS, displayValue, fieldLabel, type FieldKey, type FieldState, type VisitCard } from "@/lib/card";
import { checkDangerSigns } from "@/lib/rules";
import { t, type Lang } from "./i18n";
import { CheckIcon } from "./ui";

export function HbncCard({
  card,
  states,
  active,
  lang,
  compact = false,
}: {
  card: VisitCard;
  states: Partial<Record<FieldKey, FieldState>>;
  active: FieldKey | null;
  lang: Lang;
  compact?: boolean;
}) {
  const flagged = new Set(checkDangerSigns(card).flatMap((s) => signFields(s.id)));
  const groups: ("baby" | "mother")[] = ["baby", "mother"];
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-card">
      <div className="flex items-center justify-between border-b border-line bg-paper-2/70 px-4 py-2.5">
        <p className="eyebrow text-mute">{t("card", lang)}</p>
        <p className="text-[11px] text-mute">
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-saffron align-middle" /> {t("heard", lang)}
          <span className="ml-3 mr-1 inline-block h-2 w-2 rounded-full bg-ok align-middle" /> {t("confirmed", lang)}
        </p>
      </div>
      {groups.map((g) => (
        <div key={g} className="px-2 pb-2 pt-1">
          <p className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-mute">{t(g, lang)}</p>
          <div className="grid grid-cols-2 gap-1.5">
            {FIELDS.filter((f) => f.who === g && (!compact || f.required || card[f.key] !== null)).map((f) => {
              const st = states[f.key] ?? "empty";
              const isActive = active === f.key;
              const danger = flagged.has(f.key) && card[f.key] !== null;
              return (
                <div
                  key={f.key}
                  className={`relative rounded-xl border px-3 py-2 transition-all duration-300 ${
                    isActive
                      ? "glow border-saffron bg-saffron-soft"
                      : danger
                        ? "border-danger/30 bg-danger-soft"
                        : st === "confirmed"
                          ? "border-ok/25 bg-ok-soft/60"
                          : st === "heard"
                            ? "border-saffron/30 bg-saffron-soft/50"
                            : "border-line bg-paper/60"
                  }`}
                >
                  <p className="flex items-center justify-between text-[11.5px] text-mute">
                    <span>{fieldLabel(f.key, lang)}</span>
                    {st === "confirmed" && <CheckIcon className="h-3.5 w-3.5 text-ok" />}
                    {st === "skipped" && <span className="text-[10px]">{t("skipped", lang)}</span>}
                    {f.required && st === "empty" && <span className="text-[10px] text-saffron-2">•</span>}
                  </p>
                  <p className={`mt-0.5 text-[15px] font-semibold ${danger ? "text-danger" : card[f.key] === null ? "text-line" : "text-ink"}`}>
                    {displayValue(f.key, card, lang)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function signFields(id: string): FieldKey[] {
  const m: Record<string, FieldKey[]> = {
    "fast-breathing": ["breaths"],
    fever: ["tempC"],
    hypothermia: ["tempC"],
    feeding: ["feeding"],
    lethargy: ["activity"],
    convulsions: ["convulsions"],
    "chest-indrawing": ["chestIndrawing"],
    cord: ["cord"],
    jaundice: ["skin"],
    pustules: ["skin"],
    "low-weight": ["weightG"],
    "mother-bleeding": ["motherBleeding"],
    "mother-fever": ["motherFever"],
    "mother-discharge": ["motherDischarge"],
    "mother-breast": ["motherBreast"],
  };
  return m[id] ?? [];
}
