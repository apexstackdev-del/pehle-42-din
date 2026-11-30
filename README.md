# Pehle 42 Din · पहले 42 दिन

**Every newborn home visit, recorded by speaking.** *Har ghar bhent, bas bolkar.*

**▶ Live demo: [pehle-42-din.vercel.app](https://pehle-42-din.vercel.app)** · [Open the ASHA app](https://pehle-42-din.vercel.app/app) · [Pitch deck (PDF)](docs/deck/Pehle-42-Din-Pitch-Deck.pdf) · [Demo video script](docs/video/SCRIPT.md)

A voice-first prototype for ASHA workers in **five languages (हिंदी, اردو, বাংলা, मराठी, English)**, built for the **Healthcare access** theme of the India Runs on Voice hackathon (Scaler × Wispr Flow), 29–30 November 2026.

> Independent prototype. Not an NHM or Government of India service. Not connected to the RCH portal, any state health department or 108. Every newborn, mother and village in the app is sample data.

## What's new in this build

- **Five languages, end to end.** Hindi, Urdu, Bengali, Marathi and English. Each language has its own spoken prompts, read-back, field questions, danger-sign names and referral sentence, speech recognition in that language (`hi-IN`, `ur-IN`, `bn-IN`, `mr-IN`, `en-IN`), and keyword reading for the core fields, with Bengali and Urdu digits too. Mothers' names are matched across scripts ("Sunita", "सुनीता", "সুনীতার", "سنیتا"). Translations were drafted for the prototype and should be reviewed by native speakers before field use.
- **A 3D visit card (Three.js).** The paper HBNC card's cover flips open when a visit starts. Each field is handwritten onto the page as it is heard, confirmed fields get a green tick, danger fields a red ring, and the result is stamped "रेफ़र" or "ठीक". It falls back to a flat card on devices without WebGL or with reduced motion turned on.
- **A neutral village look.** Hand-painted art of things every village household shares: neem tree, lime-washed walls, hand pump, clay pot, bicycle, charpai, woven rope. No religious or festive symbols.
- **Smarter read-back, WhatsApp referral, morning briefing.** Numbers and danger findings are read back one by one, normal findings in one sentence. The result screen sends the ANM a WhatsApp summary that cites the HBNC rule. The Today screen speaks the day's plan: visits due, overdue, and claims ready.
- **Live voice on the landing page.** Choose a language, tap the woven mic, and say "तापमान सैंतीस पॉइंट आठ, साँस चौंसठ". The 3D card opens and writes it.

## The problem

India has about 10 lakh ASHA workers. Under Home Based Newborn Care (HBNC), an ASHA visits every newborn on days 3, 7, 14, 21, 28 and 42 (plus day 1 after a home birth). At each visit she checks the baby's temperature, breathing, feeding, cord and skin, and the mother's bleeding and fever, then fills in the HBNC card. She is paid ₹250 per newborn, but only when every visit is recorded.

The exam needs both hands. She holds the baby, reads a thermometer and counts breaths for a full minute, so she can't type or write. The card gets filled later from memory, often at night, across more than ten registers and apps. Studies of ASHA work describe heavy documentation, entries rejected by portals, uploads failing on weak networks, and incentives delayed or lost. A breathing count remembered as 58 instead of 64 hides a pneumonia sign.

## What it does

1. **Name the visit.** "Sunita ke bachche ka teesra visit." The app finds the baby and the visit due, reads it back, and asks "Shuru karein?"
2. **Count breaths hands-free.** "Saans gino" starts a spoken 60-second timer with ticks and a beep. She watches the chest and says the number.
3. **Describe the visit in one go.** Hindi, Hinglish or English, numbers as words or digits: "Taapmaan saintees point aath, doodh kam pee raha, naal sookhi, maa ko bukhar nahi."
4. **Hear it back, fix one thing.** Each fact is read aloud while its card cell lights up. Numbers are read twice. "Nahi, taapmaan 37.2" corrects one field. "Pata nahi" marks it not checked. Nothing is confirmed until she says "haan".
5. **Rules check for danger signs, not the AI.** Fixed thresholds from the national HBNC guidelines: breathing ≥ 60, temperature ≥ 37.5 °C or < 35.5 °C, poor feeding, lethargy, convulsions, chest indrawing, cord infection, jaundice, weight < 1,800 g, and the mother's heavy bleeding, fever or foul discharge. Any "refer" sign raises a full-screen alert with a spoken referral sentence, one-tap **Call ANM** and **Call 108**, and a time-stamped referral slip.
6. **Saved on the phone; ₹250 tracked.** Visits save to IndexedDB first and queue for sync. "7 mein se 3 visit poore. 4 aur, phir 250 rupaye ka claim ready." The ₹250 tab shows every newborn's progress, which claims are ready, and which are at risk from a missed visit.

On desktop, a **Behind the screen** panel shows each step live: what was heard and by which engine, what was extracted, what the rules found, and what was saved.

## A two-minute walkthrough for judges

1. Open **https://pehle-42-din.vercel.app** (or http://localhost:3000 after `docker compose up`). Pick a language, tap the woven mic and speak, or go straight to `/app`.
2. Select **Play demo visit**. The ASHA's replies are simulated text; everything else runs for real: extraction, read-back, the voice correction (37.2 → 37.8), confirmation, the danger-sign rules, saving and the claim count.
3. To try your own voice, open `/app` in Chrome, tap the mic, allow the microphone and say: **"Pooja ke bachche ka visit"**, then **"haan"**, then describe a visit. Or type the same sentences in the box.
4. Open the **₹250** tab and select **Hear summary**.
5. On desktop, select **Simulate no network**, do another visit, and watch it queue and then sync.

## Run it

```bash
docker compose up
```

Open http://localhost:3000. No `.env` file or key is needed. With no key, the app uses the browser's own Hindi speech recognition (hi-IN), rule-based extraction and browser voices.

To use OpenAI for transcription, extraction and the spoken voice:

```bash
cp .env.example .env    # set OPENAI_API_KEY
docker compose up --build
```

| Variable | Default | Used for |
| --- | --- | --- |
| `OPENAI_API_KEY` | empty | All model calls. Server side only. |
| `OPENAI_MODEL` | `gpt-4.1-mini` | Structured extraction of card fields (JSON schema) |
| `OPENAI_TRANSCRIBE_MODEL` | `gpt-4o-mini-transcribe` | Speech to text, with a health and number vocabulary hint |
| `OPENAI_TTS_MODEL` | `gpt-4o-mini-tts` | Spoken replies in Hindi |
| `OPENAI_TTS_VOICE` | `coral` | Voice name |

Planned provider for production: **Bhashini**, the Government of India's language platform, for speech in more Indian languages. The voice layer sits behind one hook and three API routes, so the provider can change without touching the visit flow.

`/api/status` checks the key with one tiny call (cached for 10 minutes). On the public demo, each visitor has a per-route call limit; past it, the app quietly switches to browser speech. If the key is missing, has no credit or the API is down, the app switches to browser speech on its own.

Local development:

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests: numbers, extraction, intents, rules, schedule
npm run build
```

## How voice is handled

| Situation | What the app does |
| --- | --- |
| Silence | Recording stops 2.2 s after she stops speaking, and always by 90 s. |
| Noisy room | The first 400 ms measure the noise floor. If no speech rises above it: "Awaaz saaf nahi aayi, phone thoda paas laakar phir se boliye." After two tries, quick-reply buttons and large tap options appear for that field. |
| Number words | "saintees point aath" → 37.8, "chausath" → 64, "sixty four" → 64, "सैंतीस दशमलव आठ" → 37.8, "100.2 F" → 37.9 °C, "1.7 kilo" → 1,700 g. |
| Languages | Hindi, Urdu, Bengali, Marathi and English, plus Hinglish. Devanagari, Bengali, Urdu and Latin scripts. "Maa" / "মা" / "ماں" / "आई" switches the subject to the mother until the baby is mentioned again. |
| Misheard input | Every fact is read back. Her own spoken digits override the model's reading. Any field can be corrected by voice. |
| No key, no credit, no network | Every model call has a timeout and a fallback: browser speech, rules on the phone, browser voices. The offline shell is cached by a service worker. |

## How it is built

Next.js 16, React 19, TypeScript, Tailwind CSS 4. OpenAI is called from the server only, with plain `fetch`. Visits are stored on the device with IndexedDB (`idb-keyval`).

```
src/lib/lang.ts        Five languages: prompts, read-back, questions, sign names, demo scripts
src/lib/numbers.ts     Number reading: Hinglish, Devanagari, Bengali and Urdu digits
src/components/Card3D.tsx  Three.js visit card that opens and handwrites fields
src/lib/card.ts        The HBNC card: fields, labels, read-back sentences
src/lib/extract.ts     Rule-based extraction; merging and validation of model output
src/lib/intents.ts     "haan", "nahi, taapmaan 37.2", "pata nahi", "dobara", "saans gino", visit by name
src/lib/rules.ts       Danger-sign rules and the referral sentence (no model)
src/lib/schedule.ts    HBNC schedule, due/overdue visits, ₹250 claim states
src/lib/seed.ts        12 sample newborns in Bahraich district, relative to today
src/lib/ai.ts          Three bounded OpenAI calls plus an availability probe
src/hooks/useVoice.ts  Recording, silence and noise detection, browser fallback, speech output
src/components/app/    The ASHA app: visit flow, card, ₹250 tracker
src/app/page.tsx       Landing page
```

**The model reads. It never decides.** It doesn't choose whether a baby is in danger, doesn't save anything she hasn't confirmed, and doesn't touch money. Those steps are deterministic code or are clearly marked as simulated (sync and claim submission).

## Sources

- National Health Mission, Home Based Newborn Care operational guidelines (2011, revised 2014)
- NHSRC, Handbook for ASHA Facilitators; ASHA module on HBNC
- "Community health worker payment processes: a qualitative assessment of experiences in two Indian states", *Health Policy and Planning*, 2025

Illustrations: hand-painted village artwork generated with Codex CLI (the woven-rope mic ring and border, village scene, step illustrations, geometric block-print pattern). Objects and places only: no people, no animals, no religious symbols.
