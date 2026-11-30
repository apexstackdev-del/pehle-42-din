// Danger signs. Fixed code, never the model.
// Thresholds follow the national Home Based Newborn Care (HBNC) guidelines
// (MoHFW, 2011, revised 2014) and the ASHA HBNC training module.

import type { VisitCard } from "./card";
import { SAY, SIGN_TEXT, advice, referral, type Lang } from "./lang";

export type Severity = "refer" | "advise";

export interface DangerSign {
  id: string;
  who: "baby" | "mother";
  severity: Severity;
  en: string;
  hi: string;
  /** What the finding was, e.g. "64 breaths/min (limit 60)" */
  detail: string;
}

export const RULE_TABLE = [
  { id: "fast-breathing", who: "baby", en: "Fast breathing", hi: "तेज़ साँस", threshold: "60 or more breaths a minute" },
  { id: "fever", who: "baby", en: "Fever", hi: "बुखार", threshold: "37.5 °C or more" },
  { id: "hypothermia", who: "baby", en: "Too cold", hi: "ठंडा शरीर", threshold: "Below 35.5 °C" },
  { id: "feeding", who: "baby", en: "Poor or no feeding", hi: "दूध कम या नहीं", threshold: "Feeding poorly or not at all" },
  { id: "lethargy", who: "baby", en: "Lethargy", hi: "सुस्ती", threshold: "Lethargic or unconscious" },
  { id: "convulsions", who: "baby", en: "Convulsions", hi: "झटके", threshold: "Any convulsion" },
  { id: "chest-indrawing", who: "baby", en: "Chest indrawing", hi: "पसली चलना", threshold: "Severe chest indrawing" },
  { id: "cord", who: "baby", en: "Cord infection", hi: "नाल में संक्रमण", threshold: "Red or pus at the cord" },
  { id: "jaundice", who: "baby", en: "Jaundice", hi: "पीलिया", threshold: "Yellow palms or soles" },
  { id: "pustules", who: "baby", en: "Skin pustules", hi: "फुंसियाँ", threshold: "Pustules on skin" },
  { id: "low-weight", who: "baby", en: "Very low weight", hi: "बहुत कम वज़न", threshold: "Below 1,800 g" },
  { id: "mother-bleeding", who: "mother", en: "Heavy bleeding", hi: "ज़्यादा खून", threshold: "Heavy bleeding after birth" },
  { id: "mother-fever", who: "mother", en: "Mother has fever", hi: "माँ को बुखार", threshold: "Fever" },
  { id: "mother-discharge", who: "mother", en: "Foul discharge", hi: "बदबूदार स्राव", threshold: "Foul-smelling discharge" },
  { id: "mother-breast", who: "mother", en: "Breast problem", hi: "स्तन में तकलीफ़", threshold: "Pain, swelling or cracked nipples" },
] as const;

const T = Object.fromEntries(RULE_TABLE.map((r) => [r.id, r])) as Record<string, (typeof RULE_TABLE)[number]>;

function sign(id: string, severity: Severity, detail: string): DangerSign {
  const r = T[id];
  return { id, who: r.who, severity, en: r.en, hi: r.hi, detail };
}

export function checkDangerSigns(c: VisitCard): DangerSign[] {
  const out: DangerSign[] = [];
  if (c.breaths !== null && c.breaths >= 60) out.push(sign("fast-breathing", "refer", `${c.breaths} breaths/min (limit 60)`));
  if (c.tempC !== null && c.tempC >= 37.5) out.push(sign("fever", "refer", `${c.tempC.toFixed(1)} °C (limit 37.5)`));
  if (c.tempC !== null && c.tempC < 35.5) out.push(sign("hypothermia", "refer", `${c.tempC.toFixed(1)} °C (below 35.5)`));
  if (c.feeding === "poor" || c.feeding === "none") out.push(sign("feeding", "refer", c.feeding === "none" ? "Not feeding" : "Feeding poorly"));
  if (c.activity === "lethargic") out.push(sign("lethargy", "refer", "Lethargic"));
  if (c.convulsions === true) out.push(sign("convulsions", "refer", "Convulsions reported"));
  if (c.chestIndrawing === true) out.push(sign("chest-indrawing", "refer", "Chest indrawing"));
  if (c.cord === "red" || c.cord === "pus") out.push(sign("cord", "refer", c.cord === "pus" ? "Pus at the cord" : "Red cord"));
  if (c.skin === "jaundice") out.push(sign("jaundice", "refer", "Yellow palms or soles"));
  if (c.skin === "pustules") out.push(sign("pustules", "advise", "Pustules on skin"));
  if (c.weightG !== null && c.weightG < 1800) out.push(sign("low-weight", "refer", `${c.weightG} g (below 1,800)`));
  if (c.motherBleeding === "heavy") out.push(sign("mother-bleeding", "refer", "Heavy bleeding"));
  if (c.motherFever === true) out.push(sign("mother-fever", "refer", "Fever"));
  if (c.motherDischarge === "foul") out.push(sign("mother-discharge", "refer", "Foul-smelling discharge"));
  if (c.motherBreast === "problem") out.push(sign("mother-breast", "advise", "Breast pain or swelling"));
  return out;
}

/** The sentence spoken when a danger sign is found. */
export function referralSentence(signs: DangerSign[], lang: Lang = "hi"): string {
  const name = (s: DangerSign) => SIGN_TEXT[s.id]?.[lang] ?? s.en;
  const refer = signs.filter((s) => s.severity === "refer");
  if (refer.length === 0) {
    if (signs.length) return advice(signs.map(name).join(", "), lang);
    return SAY.allClear[lang];
  }
  const baby = refer.some((s) => s.who === "baby");
  const mother = refer.some((s) => s.who === "mother");
  return referral(refer.map(name).join(lang === "ur" ? "، " : ", "), baby && mother ? "both" : baby ? "baby" : "mother", lang);
}

export function signName(s: { id: string; en: string }, lang: Lang) {
  return SIGN_TEXT[s.id]?.[lang] ?? s.en;
}

/** Which card field each danger sign comes from. */
export const SIGN_FIELD: Record<string, keyof VisitCard> = {
  "fast-breathing": "breaths",
  fever: "tempC",
  hypothermia: "tempC",
  feeding: "feeding",
  lethargy: "activity",
  convulsions: "convulsions",
  "chest-indrawing": "chestIndrawing",
  cord: "cord",
  jaundice: "skin",
  pustules: "skin",
  "low-weight": "weightG",
  "mother-bleeding": "motherBleeding",
  "mother-fever": "motherFever",
  "mother-discharge": "motherDischarge",
  "mother-breast": "motherBreast",
};

export function signFieldKeys(signs: { id: string }[]): (keyof VisitCard)[] {
  return [...new Set(signs.map((s) => SIGN_FIELD[s.id]).filter(Boolean))];
}
