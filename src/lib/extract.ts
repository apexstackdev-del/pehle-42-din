// Rule-based reading of a spoken visit into HBNC card fields.
// Works with no AI key. Also used to check the model: the ASHA's own
// spoken digits always win over the model's reading.

import { EMPTY_CARD, toCelsius, type VisitCard } from "./card";
import { digitize } from "./numbers";

const NEG = /(nahi|nahin|nai\b|nhi|\bna\b|\bno\b|\bnot\b|नहीं|नही|नाही|(?:^|\s)ना(?=\s|$)|(?:^|\s)না(?=\s|$|[,.।،۔])|নেই|নয়|نہیں|(?:^|\s)نا(?=\s|$|[,.।،۔]))/i;

/** Split speech into short clauses, each about one thing. */
export function clauses(text: string): string[] {
  return digitize(text)
    .replace(/\s+(aur|and|or|और|tatha|आणि|আর|এবং|اور)\s+/gi, " | ")
    .split(/\||[,;!?।،۔\n]+|(?<!\d)\.|\.(?!\d)/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const MOTHER = /(\bmaa\b|\bma\b|\bmata\b|\bmataji\b|mummy|mother|prasuta|माँ|मां|माता|प्रसूता|आई|মায়ের|মাকে|(?:^|\s)মা(?=\s|$|[,.।،۔])|ماں|ماں کو|والدہ)/i;
const BABY = /(bachch|bacch|baby|shishu|navjaat|बच्च|शिशु|नवजात|बाळ|বাচ্চা|শিশু|بچ|نومولود)/i;

const K = {
  temp: /(taapmaan|tapman|tapmaan|taapman|temperature|temp|bukhar|taap|तापमान|बुखार|ताप|टेम्परेचर|তাপমাত্রা|জ্বর|درجۂ حرارت|درجہ حرارت|ٹمپریچر|بخار)/i,
  breath: /(saans|sans|saas|swas|shwas|breath|breathing|respiration|साँस|सांस|श्वास|শ্বাস|নিঃশ্বাস|سانس)/i,
  feed: /(doodh|dudh|feed|stanpaan|breastfeed|peena|pee raha|pee rahi|pi raha|pi rahi|दूध|स्तनपान|पी रहा|पी रही|पितंय|पितो|पिते|पीत|पिणे|দুধ|খাচ্ছে|খায়|دودھ|پی رہا|پی رہی)/i,
  lethargic: /(sust|susth|lethargic|dheela|dhila|behosh|kam hil|sota rehta|सुस्त|ढीला|बेहोश|নিস্তেজ|ঝিমিয়ে|سست)/i,
  active: /(chust|active|khel raha|hil raha|haath pair chala|ro raha|tez ro|चुस्त|सक्रिय|চপল|सक्रिय|चपळ|সক্রিয়|چست)/i,
  cord: /(naal|nal\b|naabhi|nabhi|cord|navel|नाल|नाभि|नाळ|নাড়ি|নাভি|نال|ناف)/i,
  skin: /(twacha|skin|chamdi|hatheli|talve|tvacha|त्वचा|हथेली|तलवे|त्वचा|तळहात|तळवे|ত্বক|তালু|جلد|ہتھیلی|تلوے)/i,
  yellow: /(peel|pila|pili|yellow|jaundice|piliya|पील|पीला|पीली|पीलिया|पिवळ|कावीळ|হলুদ|জন্ডিস|پیل|یرقان)/i,
  pustule: /(daane|dane|phunsi|funsi|pustule|दाने|फुंसी|पुरळ|ফুসকুড়ি|پھنس|دانے)/i,
  convulsion: /(jhatke|jhatka|daura|convulsion|fit\b|akad|झटक|दौरा|अकड़|খিঁচুনি|جھٹک)/i,
  indrawing: /(pasli|chhati andar|chest indrawing|indrawing|पसली|छाती आत|बरगडी|বুক বসে|বুকের খাঁচা|پسلی)/i,
  weight: /(wazan|vazan|vajan|weight|वज़न|वजन|ওজন|وزن)/i,
  bleeding: /(khoon|khun|bleeding|raktsrav|rakt|खून|रक्तस्राव|रक्त|রক্ত|خون)/i,
  discharge: /(badboo|badbu|smell|durgandh|safed paani|बदबू|दुर्गंध|दुर्गंधी|দুর্গন্ধ|স্রাব|بدبو)/i,
  breast: /(stan\b|breast|nipple|chhati mein dard|doodh nahi utar|स्तन|স্তন|پستان)/i,
  fahrenheit: /(fahrenheit|farenheit|\bf\b|फ़ारेनहाइट|फारेनहाइट)/i,
};

function firstNumberAfter(clause: string, key: RegExp): number | null {
  const m = clause.match(key);
  const start = m ? (m.index ?? 0) + m[0].length : 0;
  const after = clause.slice(start).match(/\d+(?:\.\d+)?/);
  if (after) return Number(after[0]);
  const before = clause.slice(0, m?.index ?? 0).match(/(\d+(?:\.\d+)?)\D*$/);
  return before ? Number(before[1]) : null;
}

export function extractRules(text: string): VisitCard {
  const card: VisitCard = { ...EMPTY_CARD };
  let subject: "baby" | "mother" = "baby";

  for (const c of clauses(text)) {
    // Subject carries over until someone else is named.
    if (MOTHER.test(c)) subject = "mother";
    else if (BABY.test(c)) subject = "baby";
    const neg = NEG.test(c);

    if (subject === "mother") {
      if (K.temp.test(c) || /bukhar|fever|बुखार|ताप|জ্বর|بخار/i.test(c)) {
        const n = firstNumberAfter(c, K.temp);
        card.motherFever = n !== null ? toCelsius(n, K.fahrenheit.test(c)) >= 38 : !neg;
      }
      if (K.bleeding.test(c)) card.motherBleeding = neg ? "normal" : /(zyada|jyada|bahut|heavy|adhik|ज़्यादा|ज्यादा|बहुत|जास्त|বেশি|زیادہ|بہت)/i.test(c) ? "heavy" : "normal";
      if (K.discharge.test(c)) card.motherDischarge = neg ? "normal" : "foul";
      if (K.breast.test(c)) card.motherBreast = neg ? "normal" : /(dard|soojan|sujan|crack|fat|pain|swelling|दर्द|सूजन|दुख|सूज|ব্যথা|ফোলা|درد|سوجن)/i.test(c) ? "problem" : "normal";
      if (K.feed.test(c) && !K.breast.test(c) && card.feeding === null && /(pila rahi|pilati|feed kara)/i.test(c)) card.feeding = neg ? "poor" : "good";
      continue;
    }

    if (K.breath.test(c)) {
      const n = firstNumberAfter(c, K.breath);
      if (n !== null && n >= 10 && n <= 150) card.breaths = Math.round(n);
    }
    if (K.temp.test(c)) {
      const n = firstNumberAfter(c, K.temp);
      if (n !== null) {
        const t = toCelsius(n, K.fahrenheit.test(c));
        if (t >= 30 && t <= 43) card.tempC = t;
      } else if (/bukhar|fever|बुखार|ताप|জ্বর|بخار/i.test(c)) {
        // "bukhar nahi" without a number: leave temperature for the ASHA to say
      }
    }
    if (K.feed.test(c)) {
      if (/(bilkul nahi|bilkul nahin|nahi pee|nahin pee|nahi pi|नहीं पी|बिल्कुल नहीं|अजिबात|একদম না|بالکل نہیں)/i.test(c) && !/(theek|thik|achh|acch|well|ठीक|अच्छ|नीट|चांगल|ঠিকমতো|ভালো|ٹھیک|اچھ)/i.test(c)) card.feeding = "none";
      else if (/(kam|thoda|poor|kamzor|कम|थोड़ा|कमी|কম|کم)/i.test(c) || (neg && /(theek|thik|achh|acch|well|ठीक|अच्छ|नीट|चांगल|ঠিকমতো|ভালো|ٹھیک|اچھ)/i.test(c))) card.feeding = "poor";
      else if (neg) card.feeding = "none";
      else card.feeding = "good";
    }
    if (K.lethargic.test(c)) card.activity = neg ? "active" : "lethargic";
    else if (K.active.test(c)) card.activity = neg ? "lethargic" : "active";
    if (K.cord.test(c)) {
      if (/(pus|peep|mavaad|mawad|pas\b|मवाद|पीप|पू\s|পুঁজ|پیپ)/i.test(c)) card.cord = neg ? "dry" : "pus";
      else if (/(laal|lal\b|red|soojan|लाल|सूजन|লাল|لال)/i.test(c)) card.cord = neg ? "dry" : "red";
      else if (/(sookh|sukh|dry|saaf|theek|सूख|साफ|ठीक|कोरड|স্বচ্ছ|শুকনো|পরিষ্কার|سوکھ|صاف|خشک)/i.test(c)) card.cord = "dry";
    }
    if (K.yellow.test(c)) card.skin = neg ? "normal" : "jaundice";
    else if (K.pustule.test(c)) card.skin = neg ? "normal" : "pustules";
    else if (K.skin.test(c) && /(theek|normal|saaf|ठीक|साफ|স্বাভাবিক|ٹھیک)/i.test(c)) card.skin = "normal";
    if (K.convulsion.test(c)) card.convulsions = !neg;
    if (K.indrawing.test(c)) card.chestIndrawing = !neg;
    if (K.weight.test(c)) {
      const n = firstNumberAfter(c, K.weight);
      if (n !== null) {
        const kg = /(kilo|kg|किलो|কিলো|کلو)/i.test(c) || n < 10;
        const g = Math.round(kg ? n * 1000 : n);
        if (g >= 500 && g <= 6000) card.weightG = g;
      }
    }
  }
  return card;
}

/** Fill gaps in `base` from `extra`. Values in `base` win. */
export function mergeCards(base: VisitCard, extra: Partial<VisitCard>): VisitCard {
  const out = { ...base };
  for (const k of Object.keys(out) as (keyof VisitCard)[]) {
    if (out[k] === null && extra[k] !== undefined && extra[k] !== null) {
      (out as Record<string, unknown>)[k] = extra[k];
    }
  }
  return out;
}

/** Keep only fields the speaker actually changed (non-null in `update`). */
export function applyUpdate(card: VisitCard, update: Partial<VisitCard>): VisitCard {
  const out = { ...card };
  for (const [k, v] of Object.entries(update)) if (v !== null && v !== undefined) (out as Record<string, unknown>)[k] = v;
  return out;
}

/** Validate a model's JSON into a safe card (ranges and enums). */
export function sanitizeCard(raw: unknown): Partial<VisitCard> {
  if (!raw || typeof raw !== "object") return {};
  const r = raw as Record<string, unknown>;
  const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && v >= lo && v <= hi ? v : null);
  const oneOf = <T extends string>(v: unknown, vals: readonly T[]) => (typeof v === "string" && (vals as readonly string[]).includes(v) ? (v as T) : null);
  const bool = (v: unknown) => (typeof v === "boolean" ? v : null);
  let t = typeof r.tempC === "number" ? toCelsius(r.tempC) : null;
  if (t !== null && (t < 30 || t > 43)) t = null;
  const w = num(r.weightG, 500, 6000);
  const b = num(r.breaths, 10, 150);
  return {
    tempC: t,
    breaths: b === null ? null : Math.round(b),
    feeding: oneOf(r.feeding, ["good", "poor", "none"] as const),
    activity: oneOf(r.activity, ["active", "lethargic"] as const),
    cord: oneOf(r.cord, ["dry", "red", "pus"] as const),
    skin: oneOf(r.skin, ["normal", "jaundice", "pustules"] as const),
    convulsions: bool(r.convulsions),
    chestIndrawing: bool(r.chestIndrawing),
    weightG: w === null ? null : Math.round(w),
    motherFever: bool(r.motherFever),
    motherBleeding: oneOf(r.motherBleeding, ["normal", "heavy"] as const),
    motherDischarge: oneOf(r.motherDischarge, ["normal", "foul"] as const),
    motherBreast: oneOf(r.motherBreast, ["normal", "problem"] as const),
  };
}
