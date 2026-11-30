"use client";

// Visits live on the phone first (IndexedDB). A queue holds what has not
// reached the server yet. In this prototype the sync step is simulated.

import { get, set, del } from "idb-keyval";
import { buildSeed } from "./seed";
import type { Newborn, VisitRecord } from "./schedule";

const KEY = "p42:newborns:v2";

export async function loadNewborns(): Promise<Newborn[]> {
  try {
    const saved = await get<Newborn[]>(KEY);
    if (saved && saved.length) return saved;
  } catch {
    /* private mode or blocked storage: fall back to seed in memory */
  }
  const seed = buildSeed();
  await saveNewborns(seed);
  return seed;
}

export async function saveNewborns(list: Newborn[]) {
  try {
    await set(KEY, list);
  } catch {
    /* ignore */
  }
}

export async function resetSample(): Promise<Newborn[]> {
  try {
    await del(KEY);
  } catch {
    /* ignore */
  }
  return loadNewborns();
}

export function addVisit(list: Newborn[], id: string, record: VisitRecord): Newborn[] {
  return list.map((nb) =>
    nb.id === id ? { ...nb, visits: [...nb.visits.filter((v) => v.day !== record.day), record].sort((a, b) => a.day - b.day) } : nb,
  );
}

export function markSynced(list: Newborn[]): Newborn[] {
  return list.map((nb) => ({ ...nb, visits: nb.visits.map((v) => ({ ...v, synced: true })) }));
}

export function pendingCount(list: Newborn[]) {
  return list.reduce((n, nb) => n + nb.visits.filter((v) => !v.synced).length, 0);
}
