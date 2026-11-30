// What the ASHA meant by a short reply during read-back.

import { EMPTY_CARD, type FieldKey, type VisitCard } from "./card";
import { extractRules } from "./extract";
import { digitize, norm } from "./numbers";

export type Intent =
  | { type: "yes" }
  | { type: "correct"; update: Partial<VisitCard> }
  | { type: "no" }
  | { type: "unknown" }
  | { type: "repeat" }
  | { type: "breathTimer" }
  | { type: "save" }
  | { type: "startVisit"; name: string; ordinal: number | null }
  | { type: "other"; text: string };

const YES = /^(haan|han|haa|ha|hanji|haanji|ji|jee|ji haan|theek|thik|theek hai|thik hai|sahi|sahi hai|bilkul|yes|yeah|ok|okay|correct|हाँ|हां|हा|जी|जी हाँ|ठीक|ठीक है|सही|सही है|बिल्कुल|हो|होय|बरोबर|হ্যাঁ|হাঁ|ঠিক আছে|ঠিক|জি|ہاں|جی|جی ہاں|ٹھیک|صحیح|بالکل)(?=\s|$|[,.!?।،۔])/i;
const NO = /^(nahi|nahin|nai|nhi|no|galat|nope|नहीं|नही|गलत|नाही|चूक|না|ভুল|نہیں|غلط)(?=\s|$|[,.!?।،۔])/i;
const UNKNOWN = /(pata nahi|pata nahin|nahi pata|maloom nahi|dekha nahi|check nahi|पता नहीं|मालूम नहीं|देखा नहीं|माहीत नाही|पाहिलं नाही|জানি না|দেখিনি|پتا نہیں|معلوم نہیں|don.t know)/i;
const REPEAT = /(dobara|dubara|phir se|fir se|repeat|again|दोबारा|फिर से|पुन्हा|আবার|دوبارہ|پھر سے)/i;
const BREATH = /(saans gin|sans gin|saans ginn|count breath|breath count|timer|सांस गिन|साँस गिन|श्वास मोज|শ্বাস গোন|শ্বাস গুন|سانس گن)/i;
const SAVE = /(save|sambhal|bhej do|bhejo|ho gaya|pura hua|khatam|सेव|भेज|हो गया|झालं|পাঠাও|ہو گیا)/i;

const ORDINALS: [RegExp, number][] = [
  [/(pehla|pahla|pehle|first|पहला|पहले)/i, 1],
  [/(doosra|dusra|second|दूसरा)/i, 2],
  [/(teesra|tisra|third|तीसरा)/i, 3],
  [/(chautha|chotha|fourth|चौथा)/i, 4],
  [/(paanchva|panchva|paanchvan|fifth|पांचवा|पाँचवां)/i, 5],
  [/(chhatha|chhata|chhatva|sixth|छठा)/i, 6],
  [/(saatva|satva|seventh|सातवां)/i, 7],
];

function isEmptyUpdate(u: VisitCard) {
  return (Object.keys(EMPTY_CARD) as FieldKey[]).every((k) => u[k] === null);
}

export function parseIntent(raw: string): Intent {
  const text = raw.trim().replace(/[.!?।]+$/g, "");
  if (!text) return { type: "other", text: "" };
  if (BREATH.test(text)) return { type: "breathTimer" };
  if (UNKNOWN.test(text)) return { type: "unknown" };
  if (REPEAT.test(text)) return { type: "repeat" };

  const visit = text.match(/^(.+?)\s+(?:ke|ki|ka|के|की|का)\s+(?:bachche|bachhe|bacche|baby|बच्चे|बच्चा)(?=\s|$|[,.।])/i);
  if (visit && /(visit|vizit|bhent|din|विज़िट|विजिट|भेंट|दिन)/i.test(text)) {
    const ord = ORDINALS.find(([re]) => re.test(text));
    return { type: "startVisit", name: visit[1].trim(), ordinal: ord ? ord[1] : null };
  }

  const update = extractRules(text);
  if (NO.test(text)) {
    return isEmptyUpdate(update) ? { type: "no" } : { type: "correct", update };
  }
  // A bare number or field statement during read-back is also a correction.
  if (!isEmptyUpdate(update) && !YES.test(text)) return { type: "correct", update };
  if (YES.test(text)) return { type: "yes" };
  if (SAVE.test(text)) return { type: "save" };
  return { type: "other", text };
}

/** "Sunita" vs "sunitaa devi": loose match on names. */
const devaNorm = (w: string) => w.replace(/[\u093C\u0901\u0902\u0903\u094D]/g, "").replace(/[ीि]/g, "ि").replace(/[ूु]/g, "ु");

export function nameMatches(spoken: string, name: string, nameHi?: string): number {
  const first = spoken.trim().split(/\s+/)[0] ?? "";
  if (/[\u0900-\u097F]/.test(first)) {
    if (!nameHi) return 0;
    const a = devaNorm(first);
    const parts = nameHi.split(/\s+/).map(devaNorm);
    if (parts.some((p) => p === a)) return 1;
    if (parts.some((p) => p.startsWith(a) || a.startsWith(p))) return 0.8;
    if (parts.some((p) => p.slice(0, 2) === a.slice(0, 2))) return 0.5;
    return 0;
  }
  const s = norm(first);
  const parts = name.split(/\s+/).map(norm);
  if (!s) return 0;
  if (parts.some((p) => p === s)) return 1;
  if (parts.some((p) => p.startsWith(s) || s.startsWith(p))) return 0.8;
  // Levenshtein-lite: shared prefix of 3
  if (parts.some((p) => p.slice(0, 3) === s.slice(0, 3))) return 0.5;
  return 0;
}

/** The breath count she says after the timer: "chausath" -> 64 */
export function spokenCount(text: string): number | null {
  const m = digitize(text).match(/\d+/);
  if (!m) return null;
  const n = Number(m[0]);
  return n >= 10 && n <= 150 ? n : null;
}

/** Reply to a single missing-field question: "haan", "nahi", or a value. */
export function answerForField(key: FieldKey, raw: string): Partial<VisitCard> | null {
  const text = raw.trim();
  const fromRules = extractRules(text)[key];
  if (fromRules !== null && fromRules !== undefined) return { [key]: fromRules } as Partial<VisitCard>;
  const no = NO.test(text) || /(nahi|nahin|nhi|नहीं|नही|नाही|নেই|নয়|نہیں|(?:^|\s)না(?=\s|$|[,.।]))/i.test(text);
  const yes = !no && (YES.test(text) || /(\bhai\b|haan|\bha\b|है|हाँ|हां|आहे|আছে|হ্যাঁ|ہے|ہاں)/i.test(text));
  if (key === "tempC" || key === "breaths" || key === "weightG") {
    const n = Number((digitize(text).match(/\d+(?:\.\d+)?/) ?? [])[0]);
    if (!Number.isFinite(n) || n === 0) return null;
    if (key === "tempC") {
      const c = n > 50 ? Math.round((((n - 32) * 5) / 9) * 10) / 10 : n;
      return c >= 30 && c <= 43 ? { tempC: c } : null;
    }
    if (key === "breaths") return n >= 10 && n <= 150 ? { breaths: Math.round(n) } : null;
    const g = n < 10 ? Math.round(n * 1000) : Math.round(n);
    return g >= 500 && g <= 6000 ? { weightG: g } : null;
  }
  if (!yes && !no) return null;
  const map: Partial<Record<FieldKey, [unknown, unknown]>> = {
    feeding: ["good", "poor"],
    activity: ["active", "lethargic"],
    cord: ["dry", "red"],
    skin: ["jaundice", "normal"],
    convulsions: [true, false],
    chestIndrawing: [true, false],
    motherFever: [true, false],
    motherBleeding: ["heavy", "normal"],
    motherDischarge: ["foul", "normal"],
    motherBreast: ["problem", "normal"],
  };
  const pair = map[key];
  if (!pair) return null;
  return { [key]: yes ? pair[0] : pair[1] } as Partial<VisitCard>;
}

const scriptNorm = (w: string) =>
  w
    .toLowerCase()
    .replace(/[\u093C\u0901\u0902\u0903\u094D\u09BC\u0981\u0982\u09CD\u064B-\u0652]/g, "")
    .replace(/[ीि]/g, "ि")
    .replace(/[ূু]/g, "ু")
    .replace(/[ীি]/g, "ি")
    .replace(/[ूु]/g, "ु")
    .replace(/[^\p{L}\p{M}]/gu, "");

/**
 * Find which mother is meant anywhere in a spoken sentence, in any script:
 * "Sunita ke bachche ka visit", "সুনীতার বাচ্চার ভিজিট", "سنیتا کے بچے کا وزٹ".
 */
export function findMother<T extends { mother: string; motherHi?: string; motherBn?: string; motherUr?: string }>(text: string, list: T[]): T | null {
  const words = text.split(/[\s,.।،۔’‘'"“”-]+/).map(scriptNorm).filter((w) => w.length >= 2);
  let best: { nb: T; score: number } | null = null;
  for (const nb of list) {
    const firsts = [nb.mother, nb.motherHi, nb.motherBn, nb.motherUr].filter(Boolean).map((n) => scriptNorm(n!.split(/\s+/)[0]));
    for (const w of words) {
      for (const f of firsts) {
        let score = 0;
        if (w === f) score = 1;
        else if (w.startsWith(f) || f.startsWith(w)) score = 0.85; // "সুনীতার", "sunitaa"
        else if (w.length >= 3 && f.slice(0, 3) === w.slice(0, 3)) score = 0.5;
        if (score > (best?.score ?? 0)) best = { nb, score };
      }
    }
  }
  return best && best.score >= 0.5 ? best.nb : null;
}
