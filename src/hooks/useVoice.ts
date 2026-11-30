"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LANG_BY_CODE, type Lang } from "@/lib/lang";

export type VoiceState = "idle" | "listening" | "processing" | "speaking";
export type ListenError = "unclear" | "denied" | "unsupported" | "failed" | "cancelled";
export interface ListenResult {
  text: string;
  via: "openai" | "browser" | "none";
  error?: ListenError;
}

type SR = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function getSR(): (new () => SR) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const SILENCE_MS = 2200;
const MAX_MS = 90_000;
const NO_SPEECH_MS = 7000;

/** Short UI sounds: tick, beep, chime. */
export function tone(kind: "tick" | "beep" | "chime" | "alert") {
  if (typeof window === "undefined") return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const spec = { tick: [1200, 0.03, 0.05], beep: [880, 0.35, 0.25], chime: [660, 0.5, 0.18], alert: [440, 0.6, 0.28] }[kind];
    o.frequency.value = spec[0];
    o.type = kind === "alert" ? "triangle" : "sine";
    g.gain.setValueAtTime(spec[2], ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + spec[1]);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + spec[1] + 0.02);
    if (kind === "chime") {
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.frequency.value = 990;
      g2.gain.setValueAtTime(0.14, ctx.currentTime + 0.18);
      g2.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      o2.connect(g2).connect(ctx.destination);
      o2.start(ctx.currentTime + 0.18);
      o2.stop(ctx.currentTime + 0.85);
    }
    setTimeout(() => ctx.close(), 1200);
  } catch {
    /* audio blocked */
  }
}

export function useVoice() {
  const [state, setState] = useState<VoiceState>("idle");
  const [level, setLevel] = useState(0);
  const [interim, setInterim] = useState("");
  const [ai, setAi] = useState<boolean | null>(null);
  const [voiceOn, setVoiceOn] = useState(true);
  const aiRef = useRef<boolean>(false);
  const voiceOnRef = useRef(true);
  const langRef = useRef<Lang>("hi");
  const setVoiceLang = useCallback((l: Lang) => {
    langRef.current = l;
  }, []);
  const cancelRef = useRef<(() => void) | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsCache = useRef<Map<string, Promise<Blob | null>>>(new Map());

  useEffect(() => {
    let alive = true;
    fetch("/api/status")
      .then((r) => r.json())
      .then((j: { ai: boolean }) => {
        if (!alive) return;
        aiRef.current = !!j.ai;
        setAi(!!j.ai);
      })
      .catch(() => {
        aiRef.current = false;
        setAi(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    voiceOnRef.current = voiceOn;
  }, [voiceOn]);

  const browserSupported = typeof window !== "undefined" && !!getSR();
  const recorderSupported = typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

  /** Browser speech recognition (hi-IN), used with no key or when the API fails. */
  const listenBrowser = useCallback((silenceMs: number = SILENCE_MS): Promise<ListenResult> => {
    const Rec = getSR();
    if (!Rec) return Promise.resolve({ text: "", via: "none", error: "unsupported" });
    return new Promise((resolve) => {
      const rec = new Rec();
      rec.lang = LANG_BY_CODE[langRef.current].locale;
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 1;
      let finalText = "";
      let lastHeard = Date.now();
      let done = false;
      let errored: ListenError | undefined;
      const started = Date.now();
      const finish = () => {
        if (done) return;
        done = true;
        clearInterval(timer);
        try {
          rec.stop();
        } catch {
          /* ignore */
        }
        setInterim("");
        setLevel(0);
        const text = finalText.trim();
        resolve({ text, via: "browser", error: errored ?? (text ? undefined : "unclear") });
      };
      const timer = setInterval(() => {
        const now = Date.now();
        setLevel(0.25 + Math.random() * 0.35 * (now - lastHeard < 600 ? 1 : 0.2));
        if (finalText && now - lastHeard > silenceMs) finish();
        else if (!finalText && now - started > NO_SPEECH_MS + 3000) finish();
        else if (now - started > MAX_MS) finish();
      }, 120);
      rec.onresult = (e) => {
        lastHeard = Date.now();
        let interimText = "";
        let fin = "";
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) fin += r[0].transcript + " ";
          else interimText += r[0].transcript;
        }
        finalText = fin;
        setInterim((fin + interimText).trim());
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") errored = "denied";
        else if (e.error !== "no-speech" && e.error !== "aborted") errored = "failed";
        finish();
      };
      rec.onend = () => {
        // Chrome ends after a pause even in continuous mode
        if (!done) finish();
      };
      cancelRef.current = () => {
        errored = "cancelled";
        finish();
      };
      try {
        rec.start();
      } catch {
        errored = "failed";
        finish();
      }
    });
  }, []);

  /** Record with silence detection, then OpenAI transcription. */
  const listenOpenAI = useCallback(async (silenceMs: number = SILENCE_MS): Promise<ListenResult | "fallback"> => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch {
      return { text: "", via: "none", error: "denied" };
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    const buf = new Float32Array(an.fftSize);
    const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((m) => MediaRecorder.isTypeSupported?.(m)) ?? "";
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    const result = await new Promise<{ blob: Blob | null; reason: "ok" | "unclear" | "cancelled" }>((resolve) => {
      const t0 = performance.now();
      let floorSum = 0;
      let floorN = 0;
      let threshold = 0.02;
      let speechMs = 0;
      let speaking = false;
      let lastLoud = t0;
      let reason: "ok" | "unclear" | "cancelled" = "ok";
      let stopped = false;
      const stop = (r: typeof reason) => {
        if (stopped) return;
        stopped = true;
        reason = r;
        clearInterval(iv);
        try {
          rec.stop();
        } catch {
          resolve({ blob: null, reason });
        }
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        ctx.close();
        setLevel(0);
        resolve({ blob: reason === "ok" && chunks.length ? new Blob(chunks, { type: rec.mimeType || "audio/webm" }) : null, reason });
      };
      const iv = setInterval(() => {
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length);
        const now = performance.now();
        setLevel(Math.min(1, rms / Math.max(threshold * 3, 0.05)));
        if (now - t0 < 400) {
          // Noise floor from the first 400 ms
          floorSum += rms;
          floorN++;
          threshold = Math.max(0.018, (floorSum / floorN) * 2.4);
          return;
        }
        if (rms > threshold) {
          speechMs += 50;
          lastLoud = now;
          if (speechMs > 150) speaking = true;
        }
        if (speaking && now - lastLoud > silenceMs) stop("ok");
        else if (!speaking && now - t0 > NO_SPEECH_MS) stop("unclear");
        else if (now - t0 > MAX_MS) stop("ok");
      }, 50);
      cancelRef.current = () => stop("cancelled");
      rec.start(250);
    });

    if (result.reason === "cancelled") return { text: "", via: "openai", error: "cancelled" };
    if (result.reason === "unclear" || !result.blob) return { text: "", via: "openai", error: "unclear" };
    setState("processing");
    try {
      const fd = new FormData();
      fd.append("audio", result.blob, "visit");
      fd.append("lang", langRef.current);
      const r = await fetch("/api/transcribe", { method: "POST", body: fd });
      if (!r.ok) return "fallback";
      const j = (await r.json()) as { text?: string };
      const text = (j.text ?? "").trim();
      return { text, via: "openai", error: text ? undefined : "unclear" };
    } catch {
      return "fallback";
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  }, []);

  const listen = useCallback(async (opts?: { silenceMs?: number }): Promise<ListenResult> => {
    stopSpeaking();
    setInterim("");
    setState("listening");
    try {
      if (aiRef.current && recorderSupported) {
        const r = await listenOpenAI(opts?.silenceMs);
        if (r !== "fallback") return r;
        // API failed (no credit, network): switch to the browser for the rest of the session.
        aiRef.current = false;
        setAi(false);
        return { text: "", via: "openai", error: "failed" };
      }
      return await listenBrowser(opts?.silenceMs);
    } finally {
      cancelRef.current = null;
      setState("idle");
    }
  }, [listenBrowser, listenOpenAI, recorderSupported, stopSpeaking]);

  const cancel = useCallback(() => {
    cancelRef.current?.();
    stopSpeaking();
    setState("idle");
  }, [stopSpeaking]);

  const speakBrowser = useCallback((text: string) => {
    return new Promise<void>((resolve) => {
      const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
      if (!synth) return resolve();
      const u = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const loc = LANG_BY_CODE[langRef.current].locale;
      const base = loc.slice(0, 2);
      u.voice = voices.find((v) => v.lang === loc) ?? voices.find((v) => v.lang.startsWith(base)) ?? (base === "ur" ? voices.find((v) => v.lang.startsWith("hi")) : null) ?? null;
      u.lang = u.voice?.lang ?? loc;
      u.rate = 0.95;
      const fallback = setTimeout(resolve, 1500 + text.length * 85);
      u.onend = () => {
        clearTimeout(fallback);
        resolve();
      };
      u.onerror = () => {
        clearTimeout(fallback);
        resolve();
      };
      synth.cancel();
      synth.speak(u);
    });
  }, []);

  /** Fetch (or reuse) OpenAI speech for a sentence. */
  const fetchTts = useCallback((text: string): Promise<Blob | null> => {
    const key = `${langRef.current}|${text}`;
    const hit = ttsCache.current.get(key);
    if (hit) return hit;
    const p = fetch("/api/speak", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, lang: langRef.current }) })
      .then((r) => (r.ok ? r.blob() : null))
      .catch(() => null);
    ttsCache.current.set(key, p);
    if (ttsCache.current.size > 60) ttsCache.current.delete(ttsCache.current.keys().next().value as string);
    return p;
  }, []);

  /** Start downloading speech for sentences we are about to say. */
  const prefetch = useCallback(
    (texts: string[]) => {
      if (!aiRef.current || !voiceOnRef.current) return;
      texts.forEach((t) => void fetchTts(t));
    },
    [fetchTts],
  );

  /** Speak a sentence in the chosen language. OpenAI voice if available, else the browser voice. */
  const speak = useCallback(
    async (text: string) => {
      if (!voiceOnRef.current || !text) return;
      stopSpeaking();
      setState("speaking");
      try {
        if (aiRef.current) {
          try {
            const blob = await fetchTts(text);
            if (blob) {
              const url = URL.createObjectURL(blob);
              const a = new Audio(url);
              audioRef.current = a;
              await new Promise<void>((resolve) => {
                a.onended = () => resolve();
                a.onerror = () => resolve();
                a.onpause = () => resolve();
                a.play().catch(() => resolve());
              });
              URL.revokeObjectURL(url);
              return;
            }
          } catch {
            /* fall through */
          }
        }
        await speakBrowser(text);
      } finally {
        setState((s) => (s === "speaking" ? "idle" : s));
      }
    },
    [speakBrowser, stopSpeaking, fetchTts],
  );

  return {
    state,
    level,
    interim,
    ai,
    voiceOn,
    setVoiceOn,
    setVoiceLang,
    prefetch,
    listen,
    speak,
    cancel,
    stopSpeaking,
    canListen: recorderSupported || browserSupported,
  };
}
