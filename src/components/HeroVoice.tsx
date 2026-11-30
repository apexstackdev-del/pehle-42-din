"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useVoice } from "@/hooks/useVoice";
import { EMPTY_CARD, FIELDS, displayValue, fieldLabel, readBack, type FieldKey, type FieldState, type VisitCard } from "@/lib/card";
import { extractRules, mergeCards } from "@/lib/extract";
import { checkDangerSigns } from "@/lib/rules";
import { DEMO_SCRIPTS, LANGS, SIGN_TEXT, type Lang } from "@/lib/lang";
import { canUse3D } from "@/lib/webgl";

const Card3D = dynamic(() => import("./Card3D"), { ssr: false, loading: () => <div className="h-[390px]" /> });

const UI: Record<Lang, { press: string; listening: string; thinking: string; speaking: string; noMic: string; again: string; nothing: string; sample: string; full: string; danger: string; title: string; sub: string; ex: string }> = {
  hi: { press: "दबाइए और बोलिए", listening: "सुन रही हूँ…", thinking: "समझ रही हूँ…", speaking: "बोल रही हूँ…", noMic: "इस ब्राउज़र में माइक नहीं चलता। ‘बिना माइक के देखें’ दबाइए।", again: "आवाज़ साफ़ नहीं आई। फ़ोन पास लाकर फिर बोलिए।", nothing: "कोई जानकारी समझ नहीं आई। तापमान या साँस बोलकर देखिए।", sample: "बिना माइक के देखें", full: "पूरा विज़िट आज़माएँ →", danger: "ख़तरे का लक्षण", title: "नमूना विज़िट", sub: "बोलते ही कार्ड भरता है", ex: "“तापमान सैंतीस पॉइंट आठ, साँस चौंसठ”" },
  en: { press: "Tap and speak", listening: "Listening…", thinking: "Understanding…", speaking: "Speaking…", noMic: "This browser can’t use the mic. Tap “Try without mic”.", again: "I couldn’t hear clearly. Bring the phone closer and try again.", nothing: "No details caught. Try saying a temperature or breathing count.", sample: "Try without mic", full: "Try a full visit →", danger: "Danger sign", title: "Sample visit", sub: "The card fills as you speak", ex: "“Temperature 37.8, breathing 64”" },
  ur: { press: "دبائیے اور بولیے", listening: "سن رہی ہوں…", thinking: "سمجھ رہی ہوں…", speaking: "بول رہی ہوں…", noMic: "اس براؤزر میں مائیک نہیں چلتا۔ ’بغیر مائیک کے دیکھیں‘ دبائیے۔", again: "آواز صاف نہیں آئی۔ فون قریب لا کر پھر بولیے۔", nothing: "کوئی معلومات سمجھ نہیں آئی۔ درجۂ حرارت یا سانس بول کر دیکھیے۔", sample: "بغیر مائیک کے دیکھیں", full: "پورا وزٹ آزمائیں ←", danger: "خطرے کی علامت", title: "نمونہ وزٹ", sub: "بولتے ہی کارڈ بھرتا ہے", ex: "”درجۂ حرارت 37.8، سانس 64“" },
  bn: { press: "টিপে বলুন", listening: "শুনছি…", thinking: "বুঝছি…", speaking: "বলছি…", noMic: "এই ব্রাউজারে মাইক চলে না। ‘মাইক ছাড়া দেখুন’ টিপুন।", again: "আওয়াজ পরিষ্কার এল না। ফোন কাছে এনে আবার বলুন।", nothing: "কোনো তথ্য বোঝা গেল না। তাপমাত্রা বা শ্বাস বলে দেখুন।", sample: "মাইক ছাড়া দেখুন", full: "পুরো ভিজিট দেখুন →", danger: "বিপদের লক্ষণ", title: "নমুনা ভিজিট", sub: "বলতে বলতেই কার্ড ভরে", ex: "“তাপমাত্রা 37.8, শ্বাস 64”" },
  mr: { press: "दाबा आणि बोला", listening: "ऐकत आहे…", thinking: "समजून घेत आहे…", speaking: "बोलत आहे…", noMic: "या ब्राउझरमध्ये माइक चालत नाही. ‘माइकशिवाय पाहा’ दाबा.", again: "आवाज स्पष्ट आला नाही. फोन जवळ आणून पुन्हा बोला.", nothing: "काहीच माहिती समजली नाही. तापमान किंवा श्वास बोलून पाहा.", sample: "माइकशिवाय पाहा", full: "पूर्ण भेट पाहा →", danger: "धोक्याचे लक्षण", title: "नमुना भेट", sub: "बोलताच कार्ड भरते", ex: "“तापमान 37.8, श्वास 64”" },
};

/** The mic in the hero: speak one line of a visit and watch the card write itself. */
export function HeroVoice() {
  const voice = useVoice();
  const [lang, setLang] = useState<Lang>("hi");
  const [heard, setHeard] = useState("");
  const [card, setCard] = useState<VisitCard>(EMPTY_CARD);
  const [states, setStates] = useState<Partial<Record<FieldKey, FieldState>>>({});
  const [hint, setHint] = useState("");
  const [use3d, setUse3d] = useState(false);
  const u = UI[lang];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUse3d(canUse3D());
  }, []);

  useEffect(() => {
    voice.setVoiceLang(lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const keys = FIELDS.map((f) => f.key).filter((k) => card[k] !== null);
  const signs = checkDangerSigns(card);
  const refer = signs.filter((s) => s.severity === "refer");

  const heardStates = (c: VisitCard) => Object.fromEntries(FIELDS.filter((f) => c[f.key] !== null).map((f) => [f.key, "heard" as FieldState]));

  const show = async (text: string) => {
    setHeard(text);
    // Instant reading on the device, then the model fills any gaps.
    let c = extractRules(text);
    setCard(c);
    setStates(heardStates(c));
    try {
      const r = await fetch("/api/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const j = (await r.json()) as { card: VisitCard };
      c = mergeCards(c, j.card);
      setCard(c);
      setStates(heardStates(c));
    } catch {
      /* offline: the device reading stands */
    }
    const ks = FIELDS.map((f) => f.key).filter((k) => c[k] !== null);
    if (!ks.length) {
      setHint(u.nothing);
      await voice.speak(u.nothing);
      return;
    }
    setHint("");
    await voice.speak(ks.slice(0, 3).map((k) => readBack(k, c, lang).split(/ (?:फिर से|Again|پھر سے|আবার|पुन्हा):/)[0]).join(" "));
  };

  const onMic = async () => {
    if (voice.state === "listening") return voice.cancel();
    if (voice.state === "speaking") return voice.stopSpeaking();
    setHint("");
    setCard(EMPTY_CARD);
    setStates({});
    setHeard("");
    if (!voice.canListen) return setHint(u.noMic);
    const r = await voice.listen();
    if (r.text) return show(r.text);
    if (r.error !== "cancelled") setHint(u.again);
  };

  const pick = (l: Lang) => {
    setLang(l);
    setHeard("");
    setHint("");
    setCard(EMPTY_CARD);
    setStates({});
  };

  const listening = voice.state === "listening";
  const status = listening ? u.listening : voice.state === "processing" ? u.thinking : voice.state === "speaking" ? u.speaking : u.press;

  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-3 flex flex-wrap justify-center gap-1.5" role="radiogroup" aria-label="Language">
        {LANGS.map((l) => (
          <button
            key={l.code}
            role="radio"
            aria-checked={lang === l.code}
            onClick={() => pick(l.code)}
            className={`rounded-full px-3 py-1 text-[14px] font-semibold transition ${lang === l.code ? "bg-navy text-white" : "border border-ink/15 bg-card text-ink-2 hover:border-saffron"}`}
          >
            {l.native}
          </button>
        ))}
      </div>

      <div className="flex w-full items-center justify-center gap-4">
        <div className="relative h-[150px] w-[150px] shrink-0 md:h-[170px] md:w-[170px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/weave-ring.webp" alt="" className={`absolute inset-0 h-full w-full select-none rounded-full mix-blend-multiply ${listening ? "animate-[spin_24s_linear_infinite]" : ""}`} draggable={false} />
          <button
            type="button"
            onClick={onMic}
            aria-label={status}
            className={`absolute left-1/2 top-1/2 grid h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-[0_14px_32px_-10px_rgba(148,64,31,0.7)] transition active:scale-95 md:h-[80px] md:w-[80px] ${
              listening ? "bg-danger" : voice.state === "processing" ? "bg-ink-2" : "bg-saffron hover:bg-saffron-2"
            }`}
          >
            {listening && <span className="absolute inset-0 rounded-full bg-danger/35" style={{ transform: `scale(${1 + voice.level * 0.6})`, transition: "transform 90ms linear" }} />}
            {!listening && <span className="ripple absolute inset-0 rounded-full bg-saffron/40" />}
            <svg viewBox="0 0 24 24" className="relative h-9 w-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {listening ? <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" /> : <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>}
            </svg>
          </button>
        </div>
        <div className="text-start" dir="auto">
          <p className="display text-[26px] leading-tight text-ink">{status}</p>
          <p dir="auto" className="hand mt-1 max-w-[240px] text-[18px] leading-snug text-saffron-2">
            {listening && voice.interim ? voice.interim : heard ? `“${heard.length > 90 ? heard.slice(0, 90) + "…" : heard}”` : u.ex}
          </p>
        </div>
      </div>

      <div className="mt-1 w-full">
        {use3d ? (
          <Card3D card={card} states={states} active={null} open={keys.length > 0} lang={lang} title={u.title} subtitle={u.sub} signs={keys.length ? signs : null} height={390} />
        ) : (
          keys.length > 0 && (
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {keys.map((k) => (
                <span key={k} className="rounded-full bg-ok-soft px-2.5 py-1 text-[13px] font-semibold text-ok">
                  {fieldLabel(k, lang)}: {displayValue(k, card, lang)}
                </span>
              ))}
            </div>
          )
        )}
      </div>

      {hint && <p className="mt-1 max-w-[360px] text-[15px] text-danger">{hint}</p>}
      {refer.length > 0 && (
        <p dir="auto" className="mt-1 rounded-xl bg-danger px-3 py-2 text-[14px] font-semibold text-white">
          {u.danger}: {refer.map((s) => SIGN_TEXT[s.id]?.[lang] ?? s.en).join(", ")} · PHC
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[14px]">
        <button type="button" onClick={() => show(DEMO_SCRIPTS[lang][2])} className="rounded-full border border-ink/20 bg-card px-4 py-1.5 font-medium text-ink-2 hover:border-saffron">
          {u.sample}
        </button>
        <Link href="/app?demo=1" className="rounded-full bg-navy px-4 py-1.5 font-semibold text-white hover:bg-navy-2">
          {u.full}
        </Link>
      </div>
    </div>
  );
}
