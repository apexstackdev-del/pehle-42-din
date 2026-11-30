"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useVoice, tone } from "@/hooks/useVoice";
import { EMPTY_CARD, FIELDS, displayValue, fieldAsk, fieldLabel, missingRequired, readBack, type FieldKey, type FieldState, type VisitCard } from "@/lib/card";
import { applyUpdate, extractRules } from "@/lib/extract";
import { answerForField, findMother, parseIntent, spokenCount } from "@/lib/intents";
import { checkDangerSigns, referralSentence, signFieldKeys, signName, type DangerSign } from "@/lib/rules";
import { ASHA } from "@/lib/seed";
import { INCENTIVE_RS, claimState, fmtDate, motherName, nextVisit, scheduleFor, slots, villageName, type Newborn, type Slot } from "@/lib/schedule";
import { DEMO_SCRIPTS, LANGS, LANG_BY_CODE, anmSummary, briefing, allVisitsDone, babyOf, breathOk, claimLine as claimLineText, claimSummary, claimsSent, confirmStart, say as sayText } from "@/lib/lang";
import { addVisit, loadNewborns, markSynced, pendingCount, resetSample, saveNewborns } from "@/lib/store";
import { LogoMark } from "@/components/Logo";
import { HbncCard } from "./HbncCard";
import dynamic from "next/dynamic";
import { canUse3D } from "@/lib/webgl";

const Card3D = dynamic(() => import("@/components/Card3D"), { ssr: false, loading: () => <div className="h-[470px]" /> });
import { claimProgress, dayLabel, nthVisit, t, visitsDueNow, waitingSync, type Lang } from "./i18n";
import { CheckIcon, MicButton, PhoneIcon, ProgressRing, SpeakerIcon, SpeakingBars } from "./ui";

type Tab = "today" | "visit" | "claims";
type Phase = "idle" | "confirm" | "narrate" | "breath" | "processing" | "readback" | "confirmAll" | "ask" | "result";
type LogKind = "say" | "heard" | "extract" | "rule" | "save" | "info";
interface LogItem {
  id: number;
  kind: LogKind;
  text: string;
  at: string;
}



export default function AshaApp() {
  const params = useSearchParams();
  const voice = useVoice();
  const [lang, setLang] = useState<Lang>("hi");
  const langRef = useRef<Lang>("hi");
  const L = () => langRef.current;
  const [bigText, setBigText] = useState(false);
  const [tab, setTab] = useState<Tab>(() => {
    const t = params.get("tab");
    if (t === "claims" || t === "250") return "claims";
    if (t === "visit" || params.get("demo") === "1") return "visit";
    return "today";
  });
  const [newborns, setNewborns] = useState<Newborn[]>([]);
  const [online, setOnline] = useState(true);
  const [forceOffline, setForceOffline] = useState(false);

  // Visit state
  const [current, setCurrent] = useState<{ nb: Newborn; slot: Slot } | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [card, setCardState] = useState<VisitCard>(EMPTY_CARD);
  const [states, setStates] = useState<Partial<Record<FieldKey, FieldState>>>({});
  const [active, setActive] = useState<FieldKey | null>(null);
  const [prompt, setPrompt] = useState("");
  const [heard, setHeard] = useState("");
  const [signs, setSigns] = useState<DangerSign[] | null>(null);
  const [tapField, setTapField] = useState<FieldKey | null>(null);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [breathLeft, setBreathLeft] = useState<number | null>(null);
  const [typed, setTyped] = useState("");
  const [log, setLog] = useState<LogItem[]>([]);
  const [demo, setDemo] = useState(false);
  const [savedNote, setSavedNote] = useState<string>("");
  const [use3d, setUse3d] = useState(false);
  const cardWrapRef = useRef<HTMLDivElement>(null);

  const cardRef = useRef<VisitCard>(EMPTY_CARD);
  const currentRef = useRef<{ nb: Newborn; slot: Slot } | null>(null);
  const transcriptRef = useRef<string[]>([]);
  const runRef = useRef(0);
  const typedResolver = useRef<((s: string) => void) | null>(null);
  const breathEnd = useRef<(() => void) | null>(null);
  const demoQueue = useRef<string[]>([]);
  const newbornsRef = useRef<Newborn[]>([]);
  const logId = useRef(0);

  useEffect(() => {
    langRef.current = lang;
    voice.setVoiceLang(lang);
    try {
      localStorage.setItem("p42:lang", lang);
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const isOnline = online && !forceOffline;
  const isOnlineRef = useRef(isOnline);
  useEffect(() => {
    isOnlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    newbornsRef.current = newborns;
  }, [newborns]);

  // Load newborns from the phone
  useEffect(() => {
    loadNewborns().then(setNewborns);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUse3d(canUse3D());
    try {
      const saved = localStorage.getItem("p42:lang") as Lang | null;
      if (saved && LANG_BY_CODE[saved]) setLang(saved);
    } catch {}
    const up = () => setOnline(navigator.onLine);
    up();
    window.addEventListener("online", up);
    window.addEventListener("offline", up);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", up);
    };
  }, []);

  const addLog = useCallback((kind: LogKind, text: string) => {
    const at = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setLog((l) => [{ id: ++logId.current, kind, text, at }, ...l].slice(0, 60));
  }, []);

  // Simulated sync when the network is back
  useEffect(() => {
    if (!isOnline || pendingCount(newborns) === 0) return;
    const id = setTimeout(() => {
      setNewborns((list) => {
        const next = markSynced(list);
        saveNewborns(next);
        return next;
      });
      addLog("save", "Network back: queued visits synced (simulated in this prototype).");
    }, 1800);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, newborns]);

  const setCard = useCallback((c: VisitCard) => {
    cardRef.current = c;
    setCardState(c);
  }, []);

  const markStates = useCallback((keys: FieldKey[], st: FieldState) => {
    setStates((s) => {
      const n = { ...s };
      keys.forEach((k) => (n[k] = st));
      return n;
    });
  }, []);

  // ---------- speaking and hearing ----------

  const say = useCallback(
    async (text: string, run: number) => {
      if (runRef.current !== run) return;
      setPrompt(text);
      addLog("say", text);
      await voice.speak(text);
    },
    [voice, addLog],
  );

  /** Wait for an answer: voice, typed text, a quick-reply tap, or the demo script. */
  const hear = useCallback(
    async (run: number, replies: string[] = [], silenceMs?: number): Promise<string> => {
      if (runRef.current !== run) return "";
      setQuickReplies(replies);
      setHeard("");
      const typedP = new Promise<string>((resolve) => {
        typedResolver.current = resolve;
      });
      let text = "";
      if (demoQueue.current.length) {
        const line = demoQueue.current.shift()!;
        await new Promise((r) => setTimeout(r, 700));
        for (let i = 1; i <= line.length; i += 3) {
          if (runRef.current !== run) return "";
          setHeard(line.slice(0, i));
          await new Promise((r) => setTimeout(r, 18));
        }
        text = line;
        addLog("heard", `${line}  · demo reply (simulated)`);
      } else if (voice.canListen) {
        let tries = 0;
        while (runRef.current === run && tries < 2) {
          const res = await Promise.race([voice.listen({ silenceMs }), typedP.then((s) => ({ text: s, via: "typed" as const, error: undefined }))]);
          if (res.via === "typed") {
            voice.cancel();
            text = res.text;
            addLog("heard", `${text}  · typed or tapped`);
            break;
          }
          if (res.text) {
            text = res.text;
            addLog("heard", `${text}  · ${res.via === "openai" ? "OpenAI transcription" : "browser speech (hi-IN)"}`);
            break;
          }
          if (res.error === "cancelled") break;
          if (res.error === "denied") {
            await say(sayText("micDenied", L()), run);
            text = await typedP;
            break;
          }
          if (res.error === "unsupported") {
            setPrompt(sayText("unclear2", L()));
            text = await typedP;
            break;
          }
          tries++;
          if (res.error === "failed") {
            addLog("info", "OpenAI speech unavailable (no key or no credit). Switched to the browser’s Hindi speech recognition.");
            await say(sayText("again", L()), run);
          } else if (tries < 2) {
            await say(sayText("unclear1", L()), run);
          } else {
            await say(sayText("unclear2", L()), run);
            text = await typedP;
          }
        }
      } else {
        text = await typedP;
      }
      typedResolver.current = null;
      setQuickReplies([]);
      if (text) {
        setHeard(text);
        transcriptRef.current.push(text);
      }
      return text.trim();
    },
    [voice, say, addLog],
  );

  const submitTyped = (s: string) => {
    const v = s.trim();
    if (!v) return;
    setTyped("");
    if (typedResolver.current) typedResolver.current(v);
  };

  // ---------- visit flow ----------

  const resetVisit = useCallback(() => {
    runRef.current++;
    voice.cancel();
    breathEnd.current?.();
    setCurrent(null);
    currentRef.current = null;
    setPhase("idle");
    setCard({ ...EMPTY_CARD });
    setStates({});
    setActive(null);
    setPrompt("");
    setHeard("");
    setSigns(null);
    setTapField(null);
    setQuickReplies([]);
    setBreathLeft(null);
    setSavedNote("");
    transcriptRef.current = [];
  }, [voice, setCard]);

  const breathTimer = useCallback(
    async (run: number) => {
      setPhase("breath");
      await say(sayText("breathStart", L()), run);
      const total = demoQueue.current.length ? 6 : 60;
      await new Promise<void>((resolve) => {
        let left = total;
        setBreathLeft(left);
        const iv = setInterval(() => {
          left--;
          setBreathLeft(left);
          if (left > 0) tone("tick");
          if (left === Math.floor(total / 2) && total === 60) voice.speak(sayText("half", L()));
          if (left <= 0) end();
        }, 1000);
        const end = () => {
          clearInterval(iv);
          breathEnd.current = null;
          setBreathLeft(null);
          resolve();
        };
        breathEnd.current = end;
      });
      if (runRef.current !== run) return;
      tone("beep");
      await say(sayText("breathAsk", L()), run);
      const ans = await hear(run);
      const n = spokenCount(ans);
      if (n) {
        setCard({ ...cardRef.current, breaths: n });
        markStates(["breaths"], "heard");
        addLog("extract", `breaths = ${n} (from breath timer)`);
        await say(breathOk(n, L()), run);
      }
    },
    [say, hear, setCard, markStates, addLog, voice],
  );

  /** Numbers and danger findings one by one; the normal fields together in one sentence. */
  const readSmart = useCallback(
    async (keys: FieldKey[], run: number) => {
      setPhase("readback");
      const danger = new Set(signFieldKeys(checkDangerSigns(cardRef.current)));
      const NUM: FieldKey[] = ["tempC", "breaths", "weightG"];
      const solo = keys.filter((k) => NUM.includes(k) || danger.has(k));
      const rest = keys.filter((k) => !solo.includes(k));
      const restLine = rest.length ? `${sayText("rest", L())}: ${rest.map((k) => `${fieldLabel(k, L())} ${displayValue(k, cardRef.current, L())}`).join(L() === "ur" ? "، " : ", ")}${L() === "en" || L() === "mr" ? "." : L() === "ur" ? "۔" : "।"}` : "";
      voice.prefetch([...solo.map((k) => readBack(k, cardRef.current, L())), restLine, sayText("confirmAll", L())].filter(Boolean));
      for (const k of solo) {
        if (runRef.current !== run) return;
        setActive(k);
        await say(readBack(k, cardRef.current, L()), run);
      }
      if (rest.length && runRef.current === run) {
        setActive(rest[0]);
        await say(restLine, run);
      }
      setActive(null);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [say],
  );

  const readAll = useCallback(
    async (keys: FieldKey[], run: number) => {
      setPhase("readback");
      voice.prefetch([...keys.map((k) => readBack(k, cardRef.current, L())), sayText("confirmAll", L())]);
      for (const k of keys) {
        if (runRef.current !== run) return;
        setActive(k);
        await say(readBack(k, cardRef.current, L()), run);
      }
      setActive(null);
    },
    [say],
  );

  const processNarration = useCallback(
    async (text: string, run: number) => {
      setPhase("processing");
      setPrompt(sayText("processing", L()));
      let extracted: VisitCard;
      let source = "rules";
      try {
        const r = await fetch("/api/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
        const j = (await r.json()) as { card: VisitCard; source: string };
        extracted = j.card;
        source = j.source;
      } catch {
        extracted = extractRules(text); // offline: same rules, on the phone
      }
      if (runRef.current !== run) return [];
      const keys = FIELDS.map((f) => f.key).filter((k) => extracted[k] !== null);
      setCard(applyUpdate(cardRef.current, extracted));
      markStates(keys, "heard");
      addLog("extract", `${keys.length} fields filled · ${source === "rules" ? "rule-based extraction (no model)" : "OpenAI + rules (your own digits win)"}: ${keys.map((k) => `${k}=${displayValue(k, cardRef.current)}`).join(", ")}`);
      return keys;
    },
    [setCard, markStates, addLog],
  );

  const finish = useCallback(
    async (run: number) => {
      const current = currentRef.current;
      if (!current) return;
      const c = cardRef.current;
      const found = checkDangerSigns(c);
      setSigns(found);
      setPhase("result");
      setActive(null);
      addLog("rule", found.length ? `Rules found: ${found.map((s) => `${s.en} (${s.detail})`).join("; ")}` : "Rules: no danger signs.");
      const refer = found.some((s) => s.severity === "refer");
      tone(refer ? "alert" : "chime");

      // Save on the phone first
      const record = {
        day: current.slot.day,
        doneAt: new Date().toISOString(),
        card: c,
        signs: found,
        referred: refer,
        synced: false,
        transcript: transcriptRef.current.join(" | "),
      };
      const next = addVisit(newbornsRef.current, current.nb.id, record);
      setNewborns(next);
      await saveNewborns(next);
      const nb = next.find((n) => n.id === current.nb.id)!;
      const total = scheduleFor(nb.delivery).length;
      const done = nb.visits.length;
      setSavedNote(isOnlineRef.current ? "sync" : "queued");
      addLog("save", `Visit saved on the phone (IndexedDB)${isOnlineRef.current ? "" : " · offline, queued for sync"}. ${done} of ${total} visits done.`);

      await say(referralSentence(found, L()), run);
      await say(claimLineText(total, done, INCENTIVE_RS, L()), run);
      demoQueue.current = [];
      setDemo(false);
    },
    [say, addLog],
  );

  const askMissing = useCallback(
    async (run: number, skipped: Partial<Record<FieldKey, boolean>> = {}) => {
      let missing = missingRequired(cardRef.current, skipped);
      while (missing.length && runRef.current === run) {
        const k = missing[0];
        setPhase("ask");
        setActive(k);
        let answered = false;
        for (let attempt = 0; attempt < 3 && !answered && runRef.current === run; attempt++) {
          if (attempt === 2) setTapField(k);
          await say(fieldAsk(k, L()), run);
          const ans = await hear(run, [sayText("yes", L()), sayText("no", L()), sayText("dontKnow", L())]);
          const intent = parseIntent(ans);
          if (intent.type === "breathTimer" && k === "breaths") {
            await breathTimer(run);
            answered = cardRef.current.breaths !== null;
            continue;
          }
          if (intent.type === "unknown") {
            skipped[k] = true;
            markStates([k], "skipped");
            addLog("info", `${k}: marked "not checked"`);
            answered = true;
            break;
          }
          const upd = answerForField(k, ans);
          if (upd) {
            setCard(applyUpdate(cardRef.current, upd));
            markStates([k], "confirmed");
            addLog("extract", `${k} = ${displayValue(k, cardRef.current)} (direct answer)`);
            await say(readBack(k, cardRef.current, L()) + " " + sayText("ok", L()), run);
            answered = true;
          } else if (ans) {
            await say(sayText("notUnderstood", L()), run);
          }
        }
        setTapField(null);
        if (!answered) {
          skipped[k] = true;
          markStates([k], "skipped");
        }
        missing = missingRequired(cardRef.current, skipped);
      }
      setActive(null);
      if (runRef.current === run) await finish(run);
    },
    [say, hear, breathTimer, markStates, setCard, addLog, finish],
  );

  const confirmLoop = useCallback(
    async (keys: FieldKey[], run: number) => {
      for (let round = 0; round < 4 && runRef.current === run; round++) {
        setPhase("confirmAll");
        await say(sayText("confirmAll", L()), run);
        const ans = await hear(run, [sayText("yes", L()), sayText("repeat", L())]);
        const intent = parseIntent(ans);
        if (intent.type === "yes" || intent.type === "save") {
          const heardKeys = FIELDS.map((f) => f.key).filter((k) => cardRef.current[k] !== null);
          markStates(heardKeys, "confirmed");
          addLog("info", `Confirmed by voice: ${heardKeys.length} fields`);
          return true;
        }
        if (intent.type === "correct") {
          const changed = (Object.keys(intent.update) as FieldKey[]).filter((k) => intent.update[k] !== null && intent.update[k] !== undefined);
          setCard(applyUpdate(cardRef.current, intent.update));
          markStates(changed, "heard");
          addLog("extract", `Corrected by voice: ${changed.map((k) => `${k}=${displayValue(k, cardRef.current)}`).join(", ")}`);
          await readAll(changed, run);
          continue;
        }
        if (intent.type === "repeat") {
          await readSmart(keys, run);
          continue;
        }
        if (intent.type === "breathTimer") {
          await breathTimer(run);
          continue;
        }
        if (ans) await say(sayText("notUnderstoodFix", L()), run);
      }
      return runRef.current === run;
    },
    [say, hear, readAll, readSmart, setCard, markStates, addLog, breathTimer],
  );

  const narrate = useCallback(
    async (run: number) => {
      setPhase("narrate");
      await say(sayText("narrateStart", L()), run);
      let keys: FieldKey[] = [];
      for (let i = 0; i < 4 && runRef.current === run; i++) {
        const text = await hear(run, [sayText("countBreaths", L())], 3600);
        if (!text) continue;
        const intent = parseIntent(text);
        if (intent.type === "breathTimer") {
          await breathTimer(run);
          setPhase("narrate");
          await say(sayText("narrateRest", L()), run);
          continue;
        }
        keys = await processNarration(text, run);
        if (keys.length) break;
        await say(sayText("nothing", L()), run);
        setPhase("narrate");
      }
      if (runRef.current !== run) return;
      if (cardRef.current.breaths !== null && !keys.includes("breaths")) keys = ["breaths", ...keys];
      const order = FIELDS.map((f) => f.key).filter((k) => keys.includes(k));
      await readSmart(order, run);
      const ok = await confirmLoop(order, run);
      if (ok) await askMissing(run);
    },
    [say, hear, breathTimer, processNarration, readSmart, confirmLoop, askMissing],
  );

  const beginVisit = useCallback(
    async (nb: Newborn, slot: Slot, run: number, skipConfirm = false) => {
      setCurrent({ nb, slot });
      currentRef.current = { nb, slot };
      setTab("visit");
      setCard({ ...EMPTY_CARD });
      setStates({});
      setSigns(null);
      setSavedNote("");
      addLog("info", `Visit: ${nb.mother} (${nb.village}), day ${slot.day}, visit ${slot.index} of ${scheduleFor(nb.delivery).length}`);
      if (!skipConfirm) {
        setPhase("confirm");
        await say(confirmStart(motherName(nb, L()), villageName(nb, L()), slot.day, slot.index, L()), run);
        const ans = await hear(run, [sayText("yes", L()), sayText("no", L())]);
        if (parseIntent(ans).type === "no") {
          resetVisit();
          return;
        }
      }
      await narrate(run);
    },
    [say, hear, narrate, resetVisit, setCard, addLog],
  );

  /** "Sunita ke bachche ka teesra visit" from the Today screen. */
  const voiceStart = useCallback(async (initial?: string) => {
    const run = ++runRef.current;
    setTab("visit");
    setPhase("idle");
    if (!initial) {
      setPrompt(sayText("whoVisitHint", L()));
      await say(sayText("whoVisit", L()), run);
    }
    for (let i = 0; i < 3 && runRef.current === run; i++) {
      let text = "";
      if (i === 0 && initial) {
        text = initial;
        setHeard(initial);
        addLog("heard", `${initial}  · typed`);
      } else text = await hear(run);
      if (!text) continue;
      const found = findMother(text, newbornsRef.current);
      const best = found ? { nb: found } : null;
      if (!best) {
        await say(sayText("nameNotFound", L()), run);
        continue;
      }
      const slot = nextVisit(best.nb) ?? slots(best.nb).find((s) => s.status === "upcoming");
      if (!slot) {
        await say(allVisitsDone(motherName(best.nb, L()), L()), run);
        return;
      }
      await beginVisit(best.nb, slot, run);
      return;
    }
  }, [say, hear, beginVisit, addLog]);

  const startFor = (nb: Newborn) => {
    resetVisit();
    const run = ++runRef.current;
    const slot = nextVisit(nb) ?? slots(nb).find((s) => s.status === "upcoming");
    if (slot) beginVisit(nb, slot, run, true);
  };

  const playDemo = async () => {
    resetVisit();
    // Fresh sample data so the demo always starts at Sunita's 3rd visit.
    const fresh = await resetSample();
    newbornsRef.current = fresh;
    setNewborns(fresh);
    setDemo(true);
    demoQueue.current = [...DEMO_SCRIPTS[L()]];
    addLog("info", "Demo visit: sample data reset. The ASHA's replies are simulated text; everything else (extraction, read-back, rules, saving) runs for real.");
    setTimeout(() => voiceStart(), 50);
  };

  const onMic = () => {
    if (voice.state === "listening") {
      voice.cancel();
      return;
    }
    if (voice.state === "speaking") {
      voice.stopSpeaking();
      return;
    }
    if (phase === "idle" || phase === "result") {
      if (phase === "result") resetVisit();
      voiceStart();
    }
  };

  // Keep the card in view while it is being written
  useEffect(() => {
    if (["readback", "confirmAll", "ask", "breath"].includes(phase)) cardWrapRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [phase, active]);

  // ---------- derived ----------

  const groups = useMemo(() => {
    const withNext = newborns.map((nb) => ({ nb, next: nextVisit(nb), all: slots(nb) }));
    const dueNow = withNext.filter((x) => x.next).sort((a, b) => (a.next!.status === "overdue" ? -1 : 1) - (b.next!.status === "overdue" ? -1 : 1));
    const later = withNext.filter((x) => !x.next && x.all.some((s) => s.status === "upcoming"));
    return { dueNow, later };
  }, [newborns]);

  const claims = useMemo(() => {
    const rows = newborns.map((nb) => ({ nb, state: claimState(nb), done: nb.visits.length, total: scheduleFor(nb.delivery).length }));
    const ready = rows.filter((r) => r.state === "ready");
    return { rows, ready, readyRs: ready.length * INCENTIVE_RS, paidRs: rows.filter((r) => r.state === "paid").length * INCENTIVE_RS, atRisk: rows.filter((r) => r.state === "at-risk").length };
  }, [newborns]);

  const pending = pendingCount(newborns);
  const busyLabel = voice.state === "listening" ? t("listening", lang) : voice.state === "processing" ? t("processing", lang) : voice.state === "speaking" ? t("speaking", lang) : t("tapToSpeak", lang);

  const sendClaims = async () => {
    const ids = new Set(claims.ready.map((r) => r.nb.id));
    const next = newborns.map((nb) => (ids.has(nb.id) ? { ...nb, claim: "submitted" as const } : nb));
    setNewborns(next);
    await saveNewborns(next);
    addLog("save", `${ids.size} claims marked "sent to ANM" (simulated).`);
    voice.speak(claimsSent(ids.size, lang));
  };

  // ---------- render ----------

  return (
    <div className={`min-h-screen bg-paper ${bigText ? "big-text" : ""}`} lang={lang} dir="ltr">
      <div className="bg-navy px-4 py-1.5 text-center text-[11.5px] text-white/75">Prototype · sample data only · not connected to NHM, RCH portal or 108</div>
      <div className="mx-auto grid max-w-[1180px] gap-6 px-0 md:grid-cols-[480px_1fr] md:px-5 md:py-6">
        {/* Phone column */}
        <div className="relative flex min-h-[calc(100vh-30px)] flex-col bg-paper md:h-[min(880px,calc(100vh-80px))] md:min-h-[640px] md:overflow-hidden md:rounded-[30px] md:border md:border-line md:bg-card md:shadow-[0_40px_90px_-40px_rgba(22,25,49,0.45)]">
          {/* App bar */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur md:static md:bg-card">
            <Link href="/" className="flex items-center gap-2" aria-label="Back to the Pehle 42 Din home page">
              <LogoMark className="h-8 w-8" />
              <span className="leading-tight">
                <span className="block text-[14px] font-semibold text-ink">
                  {ASHA.name} <span className="font-normal text-mute">· ASHA</span>
                </span>
                <span className="block text-[11.5px] text-mute">{ASHA.area}</span>
              </span>
            </Link>
            <div className="flex items-center gap-1.5">
              <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="rounded-full border border-line bg-card px-2 py-1 text-[12.5px] font-medium text-ink-2 outline-none hover:bg-paper-2" aria-label="Language / भाषा">
                {LANGS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>
              <button onClick={() => setBigText(!bigText)} className={`rounded-full border px-2.5 py-1 text-[12px] font-semibold ${bigText ? "border-ink bg-ink text-white" : "border-line text-ink-2 hover:bg-paper-2"}`} aria-pressed={bigText} aria-label="Large text">
                Aa
              </button>
              <button onClick={() => voice.setVoiceOn(!voice.voiceOn)} className={`rounded-full border px-2 py-1 ${voice.voiceOn ? "border-line text-ink-2" : "border-ink bg-ink text-white"}`} aria-pressed={!voice.voiceOn} aria-label="Spoken replies on or off">
                <SpeakerIcon on={voice.voiceOn} />
              </button>
            </div>
          </header>

          {/* Status strip */}
          <div className="flex flex-wrap items-center gap-1.5 px-4 pt-3 text-[11px]">
            <span className={`rounded-full px-2 py-0.5 font-medium ${voice.ai ? "bg-ok-soft text-ok" : "bg-paper-2 text-ink-2"}`}>
              {voice.ai === null ? t("checkingVoice", lang) : voice.ai ? t("openaiVoice", lang) : t("browserVoice", lang)}
            </span>
            <span className={`rounded-full px-2 py-0.5 font-medium ${isOnline ? "bg-paper-2 text-ink-2" : "bg-saffron-soft text-saffron-2"}`}>
              {isOnline ? t("online", lang) : t("offline", lang)}
              {pending > 0 && waitingSync(pending, lang)}
            </span>
            <span className="rounded-full bg-paper-2 px-2 py-0.5 text-mute">{t("sample", lang)}</span>
          </div>

          <main className="flex-1 overflow-y-auto px-4 pb-44 pt-3">
            {tab === "today" && (
              <TodayView
                lang={lang}
                onBriefing={() => voice.speak(briefing(groups.dueNow.length, groups.dueNow.filter((g) => g.next?.status === "overdue").length, claims.ready.length, claims.readyRs, lang))}
                groups={groups}
                onStart={startFor}
                onReset={async () => {
                  setNewborns(await resetSample());
                  addLog("info", "Sample data reset.");
                }}
              />
            )}
            {tab === "visit" && (
              <div className="space-y-3">
                {!current && phase === "idle" && !prompt && (
                  <div className="rise rounded-[var(--radius-card)] bg-navy p-5 text-white">
                    <p className="hand text-[19px] text-haldi">{t("startVisit", lang)}</p>
                    <p className="display mt-1 text-[28px]">{t("tapMicSay", lang)}</p>
                    <p className="hand mt-2 text-[20px] text-haldi">{t("example", lang)}</p>
                    <button onClick={playDemo} className="mt-5 w-full rounded-full bg-white px-4 py-3 text-[14px] font-semibold text-ink transition hover:bg-paper-2">
                      ▶ {t("playDemo", lang)}
                    </button>
                    <p className="mt-2 text-center text-[11.5px] text-white/55">{t("demoNote", lang)}</p>
                  </div>
                )}

                {current && (
                  <div className="flex items-center justify-between rounded-[var(--radius-card)] border border-line bg-card px-4 py-3">
                    <div>
                      <p className="text-[15px] font-semibold text-ink">{babyOf(motherName(current.nb, lang), lang)}</p>
                      <p className="text-[12.5px] text-mute">
                        {villageName(current.nb, lang)} · {dayLabel(current.slot.day, lang)} · {nthVisit(current.slot.index, lang)} · {current.nb.delivery === "home" ? t("homeBirth", lang) : t("instBirth", lang)}
                      </p>
                    </div>
                    <button onClick={resetVisit} className="rounded-full border border-line px-3 py-1 text-[12px] text-mute hover:bg-paper-2">
                      {t("close", lang)}
                    </button>
                  </div>
                )}

                {/* What the app is saying */}
                {prompt && (
                  <div className="rise rounded-[var(--radius-card)] bg-paper-2 px-4 py-3.5">
                    <p className="eyebrow flex items-center gap-2 text-mute">
                      {voice.state === "speaking" ? <SpeakingBars className="text-saffron" /> : null} Pehle 42 Din
                      {demo && <span className="rounded-full bg-saffron-soft px-1.5 py-0.5 text-[9.5px] text-saffron-2">DEMO</span>}
                    </p>
                    <p dir="auto" className="mt-1.5 text-[19px] font-medium leading-snug text-ink">{prompt}</p>
                  </div>
                )}

                {heard && (
                  <div className="ml-8 rounded-[var(--radius-card)] border border-saffron/25 bg-saffron-soft/60 px-4 py-3">
                    <p className="eyebrow text-saffron-2">{t("heard", lang)}</p>
                    <p dir="auto" className="hand mt-1 text-[18px] text-ink">“{heard}”</p>
                  </div>
                )}
                {voice.state === "listening" && voice.interim && !heard && (
                  <p className="ml-8 rounded-xl bg-paper-2 px-3 py-2 text-[14px] italic text-ink-2">{voice.interim}</p>
                )}

                {phase === "breath" && breathLeft !== null && (
                  <div className="rounded-[var(--radius-card)] bg-navy p-6 text-center text-white">
                    <p className="eyebrow text-white/60">{t("countBreathsTitle", lang)}</p>
                    <p className="display mt-2 text-[72px] leading-none text-haldi">{breathLeft}</p>
                    <p className="mt-2 text-[13px] text-white/65">{t("eyesOnChest", lang)}</p>
                    <button onClick={() => breathEnd.current?.()} className="mt-4 rounded-full border border-white/30 px-4 py-1.5 text-[12px] text-white/85">
                      {t("doneCounting", lang)}
                    </button>
                  </div>
                )}

                {signs && phase === "result" && current && (
                  <ResultPanel
                    signs={signs}
                    lang={lang}
                    saved={savedNote}
                    shareText={anmSummary(
                      {
                        baby: babyOf(motherName(current.nb, lang), lang),
                        place: `${villageName(current.nb, lang)} · ${dayLabel(current.slot.day, lang)} · ${nthVisit(current.slot.index, lang)}`,
                        refer: signs.some((x) => x.severity === "refer"),
                        signs: signs.filter((x) => x.severity === "refer").map((x) => signName(x, lang)).join(", "),
                        findings: FIELDS.filter((f) => card[f.key] !== null).map((f) => `${fieldLabel(f.key, lang)}: ${displayValue(f.key, card, lang)}`).join(" · "),
                        time: new Date().toLocaleString(lang === "en" ? "en-IN" : `${lang}-IN`, { dateStyle: "medium", timeStyle: "short" }),
                      },
                      lang,
                    )}
                  />
                )}

                {current && (phase !== "idle" || Object.keys(states).length > 0) && (
                  <div ref={cardWrapRef} className="scroll-mt-2">
                    <div className="mb-1 flex justify-end">
                      <button onClick={() => setUse3d(!use3d)} className="rounded-full border border-line bg-card px-2.5 py-0.5 text-[11.5px] font-medium text-mute hover:text-ink">
                        {use3d ? t("flatCard", lang) : t("card3d", lang)}
                      </button>
                    </div>
                    {use3d ? (
                      <Card3D
                        card={card}
                        states={states}
                        active={active}
                        open={phase !== "confirm"}
                        lang={lang}
                        title={babyOf(motherName(current.nb, lang), lang)}
                        subtitle={`${villageName(current.nb, lang)} · ${dayLabel(current.slot.day, lang)} · ${nthVisit(current.slot.index, lang)}`}
                        signs={phase === "result" ? signs : null}
                        height={470}
                      />
                    ) : (
                      <HbncCard card={card} states={states} active={active} lang={lang} />
                    )}
                  </div>
                )}

                {tapField && <TapOptions field={tapField} onPick={(v) => submitTyped(v)} lang={lang} />}

                {phase === "result" && current && (
                  <ClaimLine nb={newborns.find((n) => n.id === current.nb.id)!} lang={lang} />
                )}
              </div>
            )}
            {tab === "claims" && (
              <ClaimsView lang={lang} claims={claims} onSummary={() => voice.speak(claimSummary(claims.ready.length, claims.readyRs, claims.atRisk, lang))} onSend={sendClaims} />
            )}
          </main>

          {/* Voice dock */}
          <div className="fixed inset-x-0 bottom-[60px] z-20 border-t border-line bg-card/95 px-4 pb-3 pt-3 backdrop-blur md:absolute">
            {quickReplies.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {quickReplies.map((q) => (
                  <button key={q} onClick={() => submitTyped(q)} className="rounded-full border border-line bg-paper px-3 py-1 text-[13px] text-ink-2 hover:border-saffron hover:text-ink">
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-3">
              <div className="relative grid h-[92px] w-[92px] shrink-0 place-items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/img/weave-ring.webp" alt="" className={`absolute inset-0 h-full w-full rounded-full mix-blend-multiply ${voice.state === "listening" ? "animate-[spin_24s_linear_infinite]" : ""}`} />
                <MicButton state={voice.state} level={voice.level} onPress={onMic} size="md" label={busyLabel} />
              </div>
              <form
                className="flex flex-1 items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!typedResolver.current && (phase === "idle" || phase === "result")) {
                    // Typed start: "Sunita ke bachche ka visit"
                    const v = typed.trim();
                    if (!v) return;
                    setTyped("");
                    if (phase === "result") resetVisit();
                    voiceStart(v);
                    return;
                  }
                  submitTyped(typed);
                }}
              >
                <div className="flex-1">
                  <p className="mb-1 text-[11.5px] font-medium text-mute">{busyLabel}</p>
                  <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t("typeInstead", lang)} className="w-full rounded-full border border-line bg-paper px-3.5 py-2 text-[14px] outline-none focus:border-saffron" aria-label={t("typeInstead", lang)} />
                </div>
                <button type="submit" className="mt-5 rounded-full bg-ink px-3.5 py-2 text-[13px] font-semibold text-white disabled:opacity-40" disabled={!typed.trim()}>
                  {t("send", lang)}
                </button>
              </form>
            </div>
          </div>

          {/* Tabs */}
          <nav className="fixed inset-x-0 bottom-0 z-40 grid h-[60px] grid-cols-3 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:absolute">
            {(["today", "visit", "claims"] as Tab[]).map((k) => (
              <button key={k} onClick={() => setTab(k)} className={`relative text-[13px] font-medium ${tab === k ? "text-ink" : "text-mute"}`} aria-current={tab === k}>
                {tab === k && <span className="absolute inset-x-8 top-0 h-[3px] rounded-b bg-saffron" />}
                {t(k, lang)}
                {k === "today" && groups.dueNow.length > 0 && <span className="ml-1.5 rounded-full bg-saffron px-1.5 text-[10px] font-semibold text-white">{groups.dueNow.length}</span>}
                {k === "claims" && claims.ready.length > 0 && <span className="ml-1.5 rounded-full bg-ok px-1.5 text-[10px] font-semibold text-white">{claims.ready.length}</span>}
              </button>
            ))}
          </nav>
        </div>

        {/* Behind the screen (desktop) */}
        <aside className="hidden md:block">
          <div className="sticky top-6 space-y-4">
            <div>
              <p className="eyebrow text-mute">Behind the screen</p>
              <h2 className="display mt-2 text-[34px]">The AI listens. The rules decide.</h2>
              <p className="mt-2 max-w-[520px] text-[14px] text-mute">Every step of the visit as it happens: what was heard and by which engine, what was extracted, what the danger-sign rules found, and what was saved on the phone.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-[12px]">
              <button onClick={() => setForceOffline(!forceOffline)} className={`rounded-full border px-3 py-1.5 font-medium ${forceOffline ? "border-saffron bg-saffron-soft text-saffron-2" : "border-line bg-card text-ink-2"}`}>
                {forceOffline ? "Network: off (simulated)" : "Simulate no network"}
              </button>
              <button onClick={playDemo} className="rounded-full border border-line bg-card px-3 py-1.5 font-medium text-ink-2">
                ▶ Play demo visit
              </button>
            </div>
            <div className="max-h-[560px] overflow-y-auto rounded-[var(--radius-card)] border border-line bg-card">
              {log.length === 0 ? (
                <p className="p-6 text-[14px] text-mute">Start a visit by voice, or play the demo visit. Events appear here.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {log.map((l) => (
                    <li key={l.id} className="grid grid-cols-[64px_78px_1fr] gap-2 px-4 py-2.5 text-[13px]">
                      <span className="font-mono text-[11px] text-mute">{l.at}</span>
                      <span className={`h-fit w-fit rounded-full px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${KIND_STYLE[l.kind]}`}>{l.kind}</span>
                      <span className="text-ink-2">{l.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

const KIND_STYLE: Record<LogKind, string> = {
  say: "bg-lav text-navy-2",
  heard: "bg-saffron-soft text-saffron-2",
  extract: "bg-paper-2 text-ink-2",
  rule: "bg-danger-soft text-danger",
  save: "bg-ok-soft text-ok",
  info: "bg-paper-2 text-mute",
};

// ---------- sub views ----------

function TodayView({
  lang,
  onBriefing,
  groups,
  onStart,
  onReset,
}: {
  lang: Lang;
  onBriefing: () => void;
  groups: { dueNow: { nb: Newborn; next: Slot | null }[]; later: { nb: Newborn; all: Slot[] }[] };
  onStart: (nb: Newborn) => void;
  onReset: () => void;
}) {
  return (
    <div className="space-y-5">
      <div className="rise">
        <p className="eyebrow text-mute">{fmtDate(new Date(), lang)} · {t("todaysVisits", lang)}</p>
        <h1 className="display mt-1.5 text-[30px]">
          {visitsDueNow(groups.dueNow.length, lang)}
        </h1>
        <button onClick={onBriefing} className="mt-3 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-[14px] font-semibold text-white hover:bg-navy-2">
          🔊 {t("hearBriefing", lang)}
        </button>
      </div>
      <ul className="space-y-2">
        {groups.dueNow.map(({ nb, next }) => {
          const total = scheduleFor(nb.delivery).length;
          return (
            <li key={nb.id}>
              <button onClick={() => onStart(nb)} className="flex w-full items-center gap-3 rounded-[var(--radius-card)] border border-line bg-card px-3.5 py-3 text-left transition hover:border-saffron/50 hover:shadow-[0_8px_30px_-18px_rgba(22,25,49,0.4)]">
                <ProgressRing done={nb.visits.length} total={total} size={46} tone={next!.status === "overdue" ? "danger" : "saffron"} />
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold text-ink">{babyOf(motherName(nb, lang), lang)}</span>
                  <span className="block text-[12.5px] text-mute">
                    {villageName(nb, lang)} · {dayLabel(next!.day, lang)} · {nthVisit(next!.index, lang)}
                  </span>
                </span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${next!.status === "overdue" ? "bg-danger-soft text-danger" : "bg-saffron-soft text-saffron-2"}`}>{t(next!.status === "overdue" ? "overdue" : "due", lang)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {groups.later.length > 0 && (
        <div>
          <p className="eyebrow mb-2 text-mute">{t("upcoming", lang)}</p>
          <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
            {groups.later.map(({ nb, all }) => {
              const up = all.find((s) => s.status === "upcoming")!;
              return (
                <li key={nb.id} className="flex items-center justify-between px-4 py-2.5 text-[13.5px]">
                  <span className="text-ink">{motherName(nb, lang)}</span>
                  <span className="text-mute">
                    {dayLabel(up.day, lang)} · {fmtDate(up.date, lang)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <button onClick={onReset} className="text-[12px] text-mute underline underline-offset-2">
        {t("resetSample", lang)}
      </button>
    </div>
  );
}

function ResultPanel({ signs, lang, saved, shareText }: { signs: DangerSign[]; lang: Lang; saved: string; shareText: string }) {
  const wa = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const refer = signs.filter((s) => s.severity === "refer");
  if (refer.length === 0) {
    return (
      <div className="rise rounded-[var(--radius-card)] bg-ok p-5 text-white">
        <p className="eyebrow text-white/70">{t("allClear", lang)}</p>
        <p className="display mt-2 text-[28px]">{t("allWell", lang)}</p>
        {signs.length > 0 && <p className="mt-2 text-[13.5px] text-white/85">{t("advice", lang)}: {signs.map((s) => signName(s, lang)).join(", ")}</p>}
        <SavedChip saved={saved} lang={lang} light />
        <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-3 ml-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12.5px] font-semibold text-ok">
          <WaIcon /> {t("shareAnm", lang)}
        </a>
      </div>
    );
  }
  return (
    <div className="rise overflow-hidden rounded-[var(--radius-card)] bg-danger text-white" role="alert">
      <div className="p-5">
        <p className="eyebrow text-white/75">{t("dangerSign", lang)} · {t("refer", lang)}</p>
        <p className="display mt-2 text-[30px]">{t("takeToPhc", lang)}</p>
        <ul className="mt-3 space-y-1.5">
          {refer.map((s) => (
            <li key={s.id} className="flex items-baseline justify-between gap-3 border-b border-white/15 pb-1.5 text-[14.5px]">
              <span className="font-semibold">
                {signName(s, lang)} <span className="font-normal text-white/70">· {s.who === "baby" ? t("baby", lang) : t("mother", lang)}</span>
              </span>
              <span className="text-[12.5px] text-white/80">{s.detail}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12px] text-white/70">{t("rulesNotAi", lang)}</p>
      </div>
      <div className="grid grid-cols-2 gap-px bg-white/20">
        <a href={`tel:${ASHA.anm.phone}`} className="flex items-center justify-center gap-2 bg-danger py-3.5 text-[14px] font-semibold hover:bg-[#9e271f]">
          <PhoneIcon className="h-4 w-4" /> {t("callAnm", lang)}
        </a>
        <a href="tel:108" className="flex items-center justify-center gap-2 bg-danger py-3.5 text-[14px] font-semibold hover:bg-[#9e271f]">
          <PhoneIcon className="h-4 w-4" /> {t("call108", lang)}
        </a>
      </div>
      <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 border-t border-white/20 bg-[#1f7a4d] py-3 text-[14px] font-semibold text-white hover:bg-[#19663f]">
        <WaIcon /> {t("shareAnm", lang)}
      </a>
      <div className="bg-[#9e271f] px-5 py-3">
        <p className="text-[12px] text-white/80">
          {t("referralSlip", lang)} · {new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · {refer.map((s) => s.detail).join(" · ")}
        </p>
        <SavedChip saved={saved} lang={lang} light />
      </div>
    </div>
  );
}

function SavedChip({ saved, lang, light }: { saved: string; lang: Lang; light?: boolean }) {
  if (!saved) return null;
  return (
    <p className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium ${light ? "bg-white/15 text-white" : "bg-ok-soft text-ok"}`}>
      <CheckIcon className="h-3.5 w-3.5" /> {t("savedOnPhone", lang)}
      {saved === "queued" && <span className="opacity-80">· {t("willSync", lang)}</span>}
    </p>
  );
}

function ClaimLine({ nb, lang }: { nb: Newborn; lang: Lang }) {
  if (!nb) return null;
  const total = scheduleFor(nb.delivery).length;
  const done = nb.visits.length;
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-card)] border border-line bg-card px-4 py-3">
      <ProgressRing done={done} total={total} size={50} tone={done >= total ? "ok" : "saffron"} />
      <p className="text-[14px] text-ink-2">
        {claimProgress(done, total, INCENTIVE_RS, lang)}
      </p>
    </div>
  );
}

function TapOptions({ field, onPick, lang }: { field: FieldKey; onPick: (v: string) => void; lang: Lang }) {
  const opts: Partial<Record<FieldKey, [string, string][]>> = {
    feeding: [["doodh theek se pee raha", "Feeding well"], ["doodh kam pee raha", "Feeding poorly"], ["doodh bilkul nahi pee raha", "Not feeding"]],
    activity: [["chust hai", "Active"], ["sust hai", "Lethargic"]],
    cord: [["naal sookhi hai", "Dry"], ["naal laal hai", "Red"], ["naal mein mavaad", "Pus"]],
    motherFever: [["nahi", "No fever"], ["haan", "Fever"]],
    motherBleeding: [["nahi", "Normal"], ["haan", "Heavy"]],
  };
  const list = opts[field];
  return (
    <div className="rounded-[var(--radius-card)] border border-saffron/40 bg-saffron-soft/50 p-4">
      <p className="text-[13px] font-medium text-ink">{t("tapToChoose", lang)}: {fieldLabel(field, lang)}</p>
      {list ? (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {list.map(([v, label]) => (
            <button key={v} onClick={() => onPick(v)} className="rounded-xl border border-line bg-card px-3 py-3 text-[14px] font-medium text-ink hover:border-saffron">
              {label}
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-1 text-[12.5px] text-mute">Type the number in the box below.</p>
      )}
    </div>
  );
}

function ClaimsView({
  lang,
  claims,
  onSummary,
  onSend,
}: {
  lang: Lang;
  claims: { rows: { nb: Newborn; state: string; done: number; total: number }[]; ready: unknown[]; readyRs: number; paidRs: number; atRisk: number };
  onSummary: () => void;
  onSend: () => void;
}) {
  const label = (s: string) => (s === "ready" ? t("claimReady", lang) : s === "paid" ? t("claimPaid", lang) : s === "submitted" ? t("claimSubmitted", lang) : s === "at-risk" ? t("claimAtRisk", lang) : t("inProgress", lang));
  const style = (s: string) => (s === "ready" ? "bg-ok-soft text-ok" : s === "paid" ? "bg-paper-2 text-mute" : s === "submitted" ? "bg-lav text-navy-2" : s === "at-risk" ? "bg-danger-soft text-danger" : "bg-saffron-soft text-saffron-2");
  return (
    <div className="space-y-4">
      <div className="rise rounded-[var(--radius-card)] bg-navy p-5 text-white">
        <p className="eyebrow text-white/60">{t("readyToClaim", lang)}</p>
        <p className="display mt-1 text-[52px] leading-none text-haldi">₹{claims.readyRs.toLocaleString("en-IN")}</p>
        <p className="mt-2 text-[13px] text-white/70">
          {claims.ready.length} {t("everyVisit", lang)} · ₹{INCENTIVE_RS} {t("each", lang)}
          {claims.atRisk > 0 && <span className="text-[#F5A39C]"> · {claims.atRisk} {t("atRiskMissed", lang)}</span>}
        </p>
        <div className="mt-4 flex gap-2">
          <button onClick={onSummary} className="rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink">
            🔊 {t("hearSummary", lang)}
          </button>
          <button onClick={onSend} disabled={claims.ready.length === 0} className="rounded-full border border-white/30 px-4 py-2 text-[13px] font-medium text-white disabled:opacity-40">
            {t("sendToAnm", lang)}
          </button>
        </div>
      </div>
      <ul className="space-y-2">
        {claims.rows
          .slice()
          .sort((a, b) => order(a.state) - order(b.state))
          .map((r) => (
            <li key={r.nb.id} className="flex items-center gap-3 rounded-[var(--radius-card)] border border-line bg-card px-3.5 py-3">
              <ProgressRing done={r.done} total={r.total} size={44} tone={r.state === "ready" || r.state === "paid" ? "ok" : r.state === "at-risk" ? "danger" : "saffron"} />
              <span className="flex-1">
                <span className="block text-[14.5px] font-semibold text-ink">{motherName(r.nb, lang)}</span>
                <span className="block text-[12px] text-mute">
                  {villageName(r.nb, lang)} · {r.nb.delivery === "home" ? "7" : "6"} {t("visits", lang)}
                </span>
              </span>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${style(r.state)}`}>{label(r.state)}</span>
            </li>
          ))}
      </ul>
    </div>
  );
}

function order(s: string) {
  return { ready: 0, "at-risk": 1, "in-progress": 2, submitted: 3, paid: 4 }[s] ?? 5;
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}
