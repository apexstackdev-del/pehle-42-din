// Sample data only. Synthetic newborns in Bahraich district, Uttar Pradesh.
// Dates are relative to today so the demo always has visits due.

import type { VisitCard } from "./card";
import { scheduleFor, type Delivery, type Newborn, type VisitRecord } from "./schedule";

const DAY = 86_400_000;

function normalCard(seed: number): VisitCard {
  const r = (n: number) => ((seed * 9301 + 49297 * n) % 233280) / 233280;
  return {
    tempC: Math.round((36.5 + r(1) * 0.7) * 10) / 10,
    breaths: 40 + Math.round(r(2) * 12),
    feeding: "good",
    activity: "active",
    cord: "dry",
    skin: "normal",
    convulsions: false,
    chestIndrawing: false,
    weightG: null,
    motherFever: false,
    motherBleeding: "normal",
    motherDischarge: "normal",
    motherBreast: "normal",
  };
}

interface Spec {
  id: string;
  mother: string;
  motherHi: string;
  motherBn: string;
  motherUr: string;
  village: string;
  sex: "boy" | "girl";
  age: number;
  delivery: Delivery;
  birthWeightG: number;
  doneDays: number[];
  claim?: "submitted" | "paid";
}

const SPECS: Spec[] = [
  { id: "nb-sunita", mother: "Sunita Devi", motherBn: "সুনীতা দেবী", motherUr: "سنیتا دیوی", motherHi: "सुनीता देवी", village: "Rampur", sex: "boy", age: 7, delivery: "home", birthWeightG: 2600, doneDays: [1, 3] },
  { id: "nb-pooja", mother: "Pooja Yadav", motherBn: "পূজা যাদব", motherUr: "پوجا یادو", motherHi: "पूजा यादव", village: "Bhagwanpur", sex: "girl", age: 3, delivery: "institutional", birthWeightG: 2900, doneDays: [] },
  { id: "nb-meena", mother: "Meena Kumari", motherBn: "মীনা কুমারী", motherUr: "مینا کماری", motherHi: "मीना कुमारी", village: "Rampur", sex: "girl", age: 14, delivery: "institutional", birthWeightG: 2450, doneDays: [3, 7] },
  { id: "nb-shabnam", mother: "Shabnam Bano", motherBn: "শবনম বানো", motherUr: "شبنم بانو", motherHi: "शबनम बानो", village: "Sikandarpur", sex: "boy", age: 21, delivery: "home", birthWeightG: 2750, doneDays: [1, 3, 7, 14] },
  { id: "nb-farzana", mother: "Farzana Khatoon", motherBn: "ফারজানা খাতুন", motherUr: "فرزانہ خاتون", motherHi: "फ़रज़ाना ख़ातून", village: "Belha", sex: "girl", age: 42, delivery: "institutional", birthWeightG: 3100, doneDays: [3, 7, 14, 21, 28] },
  { id: "nb-anita", mother: "Anita Verma", motherBn: "অনিতা বর্মা", motherUr: "انیتا ورما", motherHi: "अनीता वर्मा", village: "Bhagwanpur", sex: "boy", age: 9, delivery: "institutional", birthWeightG: 2300, doneDays: [3] },
  { id: "nb-sarita", mother: "Sarita Maurya", motherBn: "সরিতা মৌর্য", motherUr: "سریتا موریہ", motherHi: "सरिता मौर्य", village: "Belha", sex: "girl", age: 25, delivery: "institutional", birthWeightG: 2650, doneDays: [3, 7, 14] },
  { id: "nb-neha", mother: "Neha Singh", motherBn: "নেহা সিং", motherUr: "نیہا سنگھ", motherHi: "नेहा सिंह", village: "Sikandarpur", sex: "boy", age: 5, delivery: "institutional", birthWeightG: 3000, doneDays: [3] },
  { id: "nb-kiran", mother: "Kiran Devi", motherBn: "কিরণ দেবী", motherUr: "کرن دیوی", motherHi: "किरण देवी", village: "Rampur", sex: "girl", age: 30, delivery: "institutional", birthWeightG: 2800, doneDays: [3, 7, 14, 21, 28] },
  { id: "nb-guddi", mother: "Guddi Pal", motherBn: "গুড্ডি পাল", motherUr: "گڈی پال", motherHi: "गुड्डी पाल", village: "Bhagwanpur", sex: "boy", age: 45, delivery: "institutional", birthWeightG: 2950, doneDays: [3, 7, 14, 21, 28, 42] },
  { id: "nb-rubina", mother: "Rubina Khatoon", motherBn: "রুবিনা খাতুন", motherUr: "روبینہ خاتون", motherHi: "रूबीना ख़ातून", village: "Sikandarpur", sex: "girl", age: 50, delivery: "home", birthWeightG: 2550, doneDays: [1, 3, 7, 14, 21, 28, 42] },
  { id: "nb-savitri", mother: "Savitri Nishad", motherBn: "সাবিত্রী নিষাদ", motherUr: "ساوتری نشاد", motherHi: "सावित्री निषाद", village: "Belha", sex: "boy", age: 60, delivery: "institutional", birthWeightG: 3200, doneDays: [3, 7, 14, 21, 28, 42], claim: "paid" },
];

export function buildSeed(today = new Date()): Newborn[] {
  const t0 = new Date(today);
  t0.setHours(9, 0, 0, 0);
  return SPECS.map((s, si) => {
    const dob = new Date(t0.getTime() - s.age * DAY);
    const visits: VisitRecord[] = s.doneDays
      .filter((d) => scheduleFor(s.delivery).includes(d))
      .map((day, i) => ({
        day,
        doneAt: new Date(dob.getTime() + day * DAY + (10 + (i % 5)) * 3_600_000).toISOString(),
        card: normalCard(si * 10 + i),
        signs: [],
        referred: false,
        synced: true,
      }));
    return {
      id: s.id,
      mother: s.mother,
      motherHi: s.motherHi,
      motherBn: s.motherBn,
      motherUr: s.motherUr,
      village: s.village,
      sex: s.sex,
      dob: dob.toISOString(),
      delivery: s.delivery,
      birthWeightG: s.birthWeightG,
      visits,
      claim: s.claim ?? "none",
      sample: true as const,
    };
  });
}

export const ASHA = {
  name: "Rekha",
  area: "Rampur sub-centre, Bahraich",
  anm: { name: "ANM Kamla Didi", phone: "+910000000000" },
};

/** Spoken narrations for the one-tap demo visit. */
export const DEMO_NARRATIONS = {
  danger:
    "Taapmaan saintees point aath hai. Saans chausath ek minute mein. Bachcha doodh theek se nahi pee raha, thoda sust hai. Naal sookhi hai. Maa ko bukhar nahi hai, khoon zyada nahi aa raha.",
  clear:
    "Taapmaan chhattees point aath hai. Saans bayaalees minute mein. Bachcha doodh achhe se pee raha hai, chust hai. Naal sookhi hai, hatheli peeli nahi hai. Maa ko bukhar nahi, khoon zyada nahi.",
};
