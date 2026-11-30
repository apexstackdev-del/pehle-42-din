// HBNC visit schedule and the Rs 250 incentive.
// Institutional birth: days 3, 7, 14, 21, 28, 42. Home birth adds day 1.
// The ASHA is paid Rs 250 per newborn once every scheduled visit is recorded.

import type { VisitCard } from "./card";
import type { DangerSign } from "./rules";

export const INCENTIVE_RS = 250;

export type Delivery = "home" | "institutional";

export interface VisitRecord {
  day: number;
  doneAt: string; // ISO
  card: VisitCard;
  signs: DangerSign[];
  referred: boolean;
  synced: boolean;
  transcript?: string;
}

export interface Newborn {
  id: string;
  mother: string;
  motherHi?: string;
  motherBn?: string;
  motherUr?: string;
  village: string;
  sex: "boy" | "girl";
  dob: string; // ISO date
  delivery: Delivery;
  birthWeightG: number;
  visits: VisitRecord[];
  claim: "none" | "submitted" | "paid";
  sample: true;
}

export function scheduleFor(delivery: Delivery): number[] {
  return delivery === "home" ? [1, 3, 7, 14, 21, 28, 42] : [3, 7, 14, 21, 28, 42];
}

const DAY = 86_400_000;

export function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function ageDays(nb: Newborn, today = new Date()): number {
  return Math.round((startOfDay(today).getTime() - startOfDay(new Date(nb.dob)).getTime()) / DAY);
}

export type SlotStatus = "done" | "due" | "overdue" | "upcoming";

export interface Slot {
  day: number;
  index: number; // 1-based visit number
  status: SlotStatus;
  date: Date;
  record?: VisitRecord;
}

export function slots(nb: Newborn, today = new Date()): Slot[] {
  const age = ageDays(nb, today);
  return scheduleFor(nb.delivery).map((day, i) => {
    const record = nb.visits.find((v) => v.day === day);
    const date = new Date(startOfDay(new Date(nb.dob)).getTime() + day * DAY);
    let status: SlotStatus = "upcoming";
    if (record) status = "done";
    else if (age >= day && age <= day + 1) status = "due";
    else if (age > day + 1) status = "overdue";
    return { day, index: i + 1, status, date, record };
  });
}

/** The visit she should do now: the earliest due or overdue slot. */
export function nextVisit(nb: Newborn, today = new Date()): Slot | null {
  const s = slots(nb, today);
  return s.find((x) => x.status === "due" || x.status === "overdue") ?? null;
}

export function visitsDone(nb: Newborn) {
  return nb.visits.length;
}

export function claimState(nb: Newborn, today = new Date()): "ready" | "submitted" | "paid" | "at-risk" | "in-progress" {
  if (nb.claim === "paid") return "paid";
  if (nb.claim === "submitted") return "submitted";
  const s = slots(nb, today);
  if (s.every((x) => x.status === "done")) return "ready";
  if (s.some((x) => x.status === "overdue")) return "at-risk";
  return "in-progress";
}

export function ordinalHi(n: number) {
  return ["", "pehla", "doosra", "teesra", "chautha", "paanchva", "chhatha", "saatva"][n] ?? `${n}va`;
}

export function ordinalEn(n: number) {
  return ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th"][n] ?? `${n}th`;
}

export function fmtDate(d: Date, lang: string = "en") {
  const loc = { hi: "hi-IN", en: "en-IN", ur: "ur-IN", bn: "bn-IN", mr: "mr-IN" }[lang] ?? "en-IN";
  return d.toLocaleDateString(loc, { day: "numeric", month: "short" });
}

const VILLAGES: Record<string, { hi: string; bn: string; ur: string }> = {
  Rampur: { hi: "रामपुर", bn: "রামপুর", ur: "رامپور" },
  Bhagwanpur: { hi: "भगवानपुर", bn: "ভগবানপুর", ur: "بھگوان پور" },
  Sikandarpur: { hi: "सिकंदरपुर", bn: "সিকান্দারপুর", ur: "سکندرپور" },
  Belha: { hi: "बेलहा", bn: "বেলহা", ur: "بیلہا" },
};

type L = "hi" | "en" | "ur" | "bn" | "mr";

export function motherName(nb: Newborn, lang: L) {
  if (lang === "hi" || lang === "mr") return nb.motherHi ?? nb.mother;
  if (lang === "bn") return nb.motherBn ?? nb.mother;
  if (lang === "ur") return nb.motherUr ?? nb.mother;
  return nb.mother;
}

export function villageName(nb: Newborn, lang: L) {
  const v = VILLAGES[nb.village];
  if (!v || lang === "en") return nb.village;
  return lang === "mr" ? v.hi : v[lang];
}
