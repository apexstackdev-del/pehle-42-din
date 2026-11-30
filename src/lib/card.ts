import { FIELD_TEXT, SAY, VALUE_TEXT, units, type Lang } from "./lang";

// The HBNC (Home Based Newborn Care) visit card, as fields the ASHA speaks.

export type Feeding = "good" | "poor" | "none";
export type Activity = "active" | "lethargic";
export type Cord = "dry" | "red" | "pus";
export type Skin = "normal" | "jaundice" | "pustules";
export type Bleeding = "normal" | "heavy";
export type Discharge = "normal" | "foul";
export type Breast = "normal" | "problem";

export interface VisitCard {
  tempC: number | null;
  breaths: number | null;
  feeding: Feeding | null;
  activity: Activity | null;
  cord: Cord | null;
  skin: Skin | null;
  convulsions: boolean | null;
  chestIndrawing: boolean | null;
  weightG: number | null;
  motherFever: boolean | null;
  motherBleeding: Bleeding | null;
  motherDischarge: Discharge | null;
  motherBreast: Breast | null;
}

export type FieldKey = keyof VisitCard;


/** A field the ASHA has heard read back and said "haan" to, or marked "not checked". */
export type FieldState = "empty" | "heard" | "confirmed" | "skipped";

export const EMPTY_CARD: VisitCard = {
  tempC: null,
  breaths: null,
  feeding: null,
  activity: null,
  cord: null,
  skin: null,
  convulsions: null,
  chestIndrawing: null,
  weightG: null,
  motherFever: null,
  motherBleeding: null,
  motherDischarge: null,
  motherBreast: null,
};

export interface FieldDef {
  key: FieldKey;
  who: "baby" | "mother";
  en: string;
  hi: string;
  /** Hinglish spoken label used in read-back */
  say: string;
  required: boolean;
  /** Question asked when this required field is missing */
  ask: string;
}

export const FIELDS: FieldDef[] = [
  { key: "tempC", who: "baby", en: "Temperature", hi: "तापमान", say: "Taapmaan", required: true, ask: "Bachche ka taapmaan kitna hai?" },
  { key: "breaths", who: "baby", en: "Breaths / minute", hi: "साँस", say: "Saans", required: true, ask: "Ek minute mein saans kitni baar? 'Saans gino' bolein to timer chalu hoga." },
  { key: "feeding", who: "baby", en: "Breastfeeding", hi: "दूध पीना", say: "Doodh peena", required: true, ask: "Bachcha doodh theek se pee raha hai?" },
  { key: "activity", who: "baby", en: "Activity", hi: "चुस्ती", say: "Chusti", required: true, ask: "Bachcha chust hai? Haan ya nahi." },
  { key: "cord", who: "baby", en: "Cord", hi: "नाल", say: "Naal", required: true, ask: "Naal sookhi aur saaf hai? Haan ya nahi." },
  { key: "skin", who: "baby", en: "Skin", hi: "त्वचा", say: "Twacha", required: false, ask: "Hatheli ya talve peele hain?" },
  { key: "convulsions", who: "baby", en: "Convulsions", hi: "झटके", say: "Jhatke", required: false, ask: "Koi jhatke aaye?" },
  { key: "chestIndrawing", who: "baby", en: "Chest indrawing", hi: "पसली चलना", say: "Pasli chalna", required: false, ask: "Saans lete waqt pasli andar dhansti hai?" },
  { key: "weightG", who: "baby", en: "Weight", hi: "वज़न", say: "Wazan", required: false, ask: "Wazan kitna aaya?" },
  { key: "motherFever", who: "mother", en: "Mother: fever", hi: "माँ: बुखार", say: "Maa ko bukhar", required: true, ask: "Maa ko bukhar hai?" },
  { key: "motherBleeding", who: "mother", en: "Mother: bleeding", hi: "माँ: खून आना", say: "Maa ka khoon", required: true, ask: "Maa ko khoon zyada aa raha hai?" },
  { key: "motherDischarge", who: "mother", en: "Mother: discharge", hi: "माँ: बदबू", say: "Maa ko badboo", required: false, ask: "Badboo wala paani aa raha hai?" },
  { key: "motherBreast", who: "mother", en: "Mother: breasts", hi: "माँ: स्तन", say: "Maa ke stan", required: false, ask: "Stan mein dard ya soojan hai?" },
];

export const FIELD_BY_KEY: Record<FieldKey, FieldDef> = Object.fromEntries(FIELDS.map((f) => [f.key, f])) as Record<FieldKey, FieldDef>;

/** Text shown on the card cell. */
export function displayValue(key: FieldKey, card: VisitCard, lang: Lang = "en"): string {
  const v = card[key];
  if (v === null || v === undefined) return "—";
  if (key === "tempC") return `${(v as number).toFixed(1)} °C`;
  if (key === "breaths") return lang === "en" ? `${v} / min` : `${v} /${{ hi: "मिनट", ur: "منٹ", bn: "মিনিট", mr: "मिनिट" }[lang]}`;
  if (key === "weightG") return `${v} g`;
  if (typeof v === "boolean") return v ? SAY.yes[lang] : SAY.no[lang];
  return VALUE_TEXT[v as string]?.[lang] ?? String(v);
}

export function fieldLabel(key: FieldKey, lang: Lang) {
  return FIELD_TEXT[key][lang].label;
}

export function fieldAsk(key: FieldKey, lang: Lang) {
  return FIELD_TEXT[key][lang].ask;
}

/** Sentence read back for one field. Numbers are said twice. */
export function readBack(key: FieldKey, card: VisitCard, lang: Lang = "hi"): string {
  const label = fieldLabel(key, lang);
  const u = units(lang);
  const v = card[key];
  const sep = lang === "ur" ? "،" : ",";
  if (v === null) return `${label}: ${u.notHeard}${u.stop}`;
  if (key === "tempC") {
    const t = (v as number).toFixed(1);
    return `${label} ${t} ${u.deg}${u.stop} ${u.again}: ${t}${u.stop}`;
  }
  if (key === "breaths") return `${label} ${u.perMin(v as number)}${u.stop} ${u.again}: ${v}${u.stop}`;
  if (key === "weightG") return `${label} ${v} ${u.grams}${u.stop} ${u.again}: ${v} ${u.grams}${u.stop}`;
  void sep;
  return `${label}: ${displayValue(key, card, lang)}${u.stop}`;
}

export function missingRequired(card: VisitCard, skipped: Partial<Record<FieldKey, boolean>> = {}): FieldKey[] {
  return FIELDS.filter((f) => f.required && card[f.key] === null && !skipped[f.key]).map((f) => f.key);
}

/** Celsius from a spoken temperature that may be in Fahrenheit. */
export function toCelsius(value: number, saidFahrenheit = false): number {
  const c = saidFahrenheit || value > 50 ? ((value - 32) * 5) / 9 : value;
  return Math.round(c * 10) / 10;
}
