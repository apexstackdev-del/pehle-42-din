/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { HeroVoice } from "@/components/HeroVoice";
import { RULE_TABLE } from "@/lib/rules";

const STEPS = [
  { n: "०१", img: "/img/step-speak.webp", hi: "विज़िट का नाम बोलिए", en: "Name the visit", say: "“सुनीता के बच्चे का तीसरा विज़िट”", body: "The app finds the baby, checks which visit is due, and reads it back before starting." },
  { n: "०२", img: "/img/step-breath.webp", hi: "साँस गिनिए, नज़र बच्चे पर", en: "Count breaths, eyes on the baby", say: "“साँस गिनो”", body: "A spoken 60-second timer ticks and beeps. She watches the chest, then says the number." },
  { n: "०३", img: "/img/step-card.webp", hi: "एक बार में पूरा विज़िट बोलिए", en: "Describe the visit in one go", say: "“तापमान 37.8, दूध कम पी रहा, नाल सूखी…”", body: "Hindi, Urdu, Bengali, Marathi or English. Every fact is read back as it lights up. “नहीं, तापमान 37.2” fixes one thing." },
  { n: "०४", img: "/img/step-alert.webp", hi: "नियम ख़तरा पहचानते हैं", en: "Rules check for danger signs", say: "“बच्चे को आज ही PHC ले जाएँ”", body: "Fixed thresholds from the national HBNC guidelines decide referral, not the AI. One tap calls the ANM or 108." },
  { n: "०५", img: "/img/step-rupee.webp", hi: "फ़ोन में सेव, ₹250 पक्का", en: "Saved on the phone, ₹250 tracked", say: "“7 में से 3 विज़िट पूरे”", body: "Saved even with no network. Every newborn’s visits and the ₹250 claim, read aloud." },
];

const ROBUST = [
  { hi: "शोर वाला घर", t: "Noisy homes", b: "The first 400 ms measure the room. If speech doesn’t rise above it: “आवाज़ साफ़ नहीं आई, फ़ोन पास लाइए।” After two tries, big buttons appear for that one field." },
  { hi: "नेटवर्क नहीं", t: "No network", b: "Visits save on the phone first and wait in a queue: “फ़ोन पर सेव, नेटवर्क आते ही भेज देंगे।”" },
  { hi: "बिना AI key", t: "No AI key", b: "Every model call has a timeout and a fallback: the browser’s own Hindi speech, rule-based reading, and browser voices." },
  { hi: "देसी गिनती", t: "Numbers as she says them", b: "“सैंतीस पॉइंट आठ”, “chausath”, “100.2 F” all become numbers. Fahrenheit converts to Celsius." },
  { hi: "गलती सुधारें", t: "Fix mistakes by voice", b: "Her own spoken digits always win over the model. “पता नहीं” marks a field as not checked." },
  { hi: "नाम फ़ोन में", t: "Privacy", b: "Mother and baby names stay on the phone. Audio becomes text and is thrown away." },
];

export default function Home() {
  return (
    <div className="paper-tex min-h-screen">
      <div className="bg-navy px-4 py-2 text-center text-[13px] text-white/85">
        <span className="font-semibold text-white">हैकथॉन प्रोटोटाइप</span> · not an official NHM or Government of India service · all names and records are sample data
      </div>

      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-3">
          <Link href="/" aria-label="Pehle 42 Din home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-[15px] text-ink-2 md:flex">
            <a href="#samasya" className="hover:text-saffron-2">समस्या</a>
            <a href="#kaise" className="hover:text-saffron-2">कैसे काम करता है</a>
            <a href="#niyam" className="hover:text-saffron-2">ख़तरे के लक्षण</a>
            <a href="#gaon" className="hover:text-saffron-2">गाँव के लिए</a>
          </nav>
          <Link href="/app" className="rounded-full bg-saffron px-5 py-2 text-[15px] font-semibold text-white shadow-[0_6px_20px_-8px_rgba(193,89,15,0.8)] transition hover:bg-saffron-2">
            ऐप खोलें
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden">
          <img src="/img/hero-scene.webp" alt="A hand-painted village home in the morning: neem tree, lime-washed house, hand pump, clay pot, bicycle, charpai and a newborn weighing sling hanging from a branch" className="absolute inset-0 -z-20 h-full w-full object-cover object-right" />
          <div className="absolute inset-0 -z-10 bg-paper/88 md:bg-transparent md:bg-gradient-to-r md:from-paper md:via-paper/75 md:to-paper/0" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40px] md:h-[52px]" style={{ backgroundImage: "url(/img/weave-strip.webp)", backgroundSize: "auto 100%", backgroundRepeat: "repeat-x", backgroundPosition: "center top", mixBlendMode: "multiply" }} />
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 pb-16 pt-20 md:grid-cols-[1.05fr_0.95fr] md:pb-20 md:pt-24">
            <div className="rise">
              <p className="hand inline-block rotate-[-1.5deg] rounded-md bg-haldi/90 px-3 py-0.5 text-[19px] text-ink">आशा कार्यकर्ताओं के लिए · for ASHA workers</p>
              <h1 className="display mt-5 text-[48px] text-ink md:text-[66px]">
                बस बोलिए,
                <br />
                <span className="text-saffron-2">कार्ड अपने आप भरेगा।</span>
              </h1>
              <p className="display mt-4 text-[24px] text-navy md:text-[28px]">Every newborn visit, recorded by speaking.</p>
              <p className="mt-5 max-w-[540px] text-[18px] leading-relaxed text-ink-2">
                नवजात की घर भेंट में दोनों हाथ बच्चे पर होते हैं। <b className="text-ink">पहले 42 दिन</b> में आशा कार्यकर्ता अपनी भाषा में बोलती हैं। एचबीएनसी कार्ड खुद भरता है, ख़तरे के लक्षण पर तुरंत रेफ़रल, और उनके <b className="text-ink">₹250</b> कागज़ी गड़बड़ में नहीं अटकते।
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-[14px]">
                {["हिंदी · اردو · বাংলা · मराठी · English", "बिना नेटवर्क भी", "AI सुनता है, नियम तय करते हैं"].map((t) => (
                  <span key={t} className="rounded-full border border-ink/15 bg-card/80 px-3 py-1 text-ink-2">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="rise rounded-[40px] border border-white/60 bg-paper/75 px-4 py-7 shadow-[0_30px_70px_-35px_rgba(74,52,38,0.55)] backdrop-blur-[3px] [animation-delay:150ms] md:px-8">
              <HeroVoice />
            </div>
          </div>
        </section>

        {/* Why it's different */}
        <section aria-labelledby="diff-h" className="border-y border-line bg-paper-2">
          <div className="mx-auto max-w-[1200px] px-5 py-12 md:py-14">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <p className="hand text-[21px] text-saffron-2">क्या अलग है · why it’s different</p>
                <h2 id="diff-h" className="display mt-1 text-[34px] text-ink md:text-[44px]">एक और रजिस्टर नहीं।</h2>
                <p className="display mt-1 text-[20px] text-navy md:text-[24px]">Not another ASHA register. The card for a newborn’s first 42 days.</p>
              </div>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { k: "एक कार्ड", t: "One card, one window", b: "Built only for the newborn home visit card, the visits that decide whether a sick baby reaches care." },
                { k: "साँस गिनो", t: "Hands-free breath timer", b: "A spoken 60-second count while her eyes stay on the baby’s chest. She just says the number." },
                { k: "₹250", t: "Her pay, tracked", b: "Every visit counts toward her ₹250 per newborn. Missed visits are flagged before the claim is lost." },
                { k: "3D · 5 भाषाएँ", t: "The card writes itself", b: "Handwritten as she speaks, in Hindi, Urdu, Bengali, Marathi or English." },
                { k: "नियम, AI नहीं", t: "Rules, not AI", b: "Danger signs come from fixed national HBNC rules. The WhatsApp referral to the ANM cites the rule." },
              ].map((x) => (
                <li key={x.t} className="rounded-[20px] border border-line bg-card p-5">
                  <p className="display text-[22px] text-saffron">{x.k}</p>
                  <p className="mt-1 text-[16px] font-semibold text-ink">{x.t}</p>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{x.b}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Problem */}
        <section id="samasya" className="bg-navy text-white">
          <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-20 md:grid-cols-[1fr_1fr] md:py-24">
            <div className="overflow-hidden rounded-[26px] border-4 border-haldi/70 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]">
              <img src="/img/problem-night.webp" alt="Night: a stack of registers tied with string, a lantern and a phone on a wooden table" className="block w-full" />
            </div>
            <div>
              <p className="hand text-[22px] text-haldi">समस्या · the problem</p>
              <h2 className="display mt-2 text-[40px] md:text-[54px]">दोनों हाथ बच्चे पर।</h2>
              <p className="display mt-1 text-[24px] text-white/70 md:text-[28px]">So the card gets filled at night, from memory.</p>
              <p className="mt-6 text-[17px] leading-relaxed text-white/80">
                On days 3, 7, 14, 21, 28 and 42 after birth (plus day 1 after a home birth), the ASHA checks the baby’s temperature, breathing, feeding, cord and skin, and the mother’s bleeding and fever. Counting breaths takes a full minute of watching the chest. Nobody can type at the same time.
              </p>
              <p className="mt-4 text-[17px] leading-relaxed text-white/80">
                Studies of ASHA work describe more than ten registers, paperwork taken home, entries rejected by portals, failed uploads, and incentives delayed or lost. <span className="text-white">A breathing count remembered as 58 instead of 64 hides a pneumonia sign.</span>
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-4 px-5 pb-20 md:grid-cols-4">
            {[
              { k: "~10 लाख", v: "ASHA workers across India" },
              { k: "6–7", v: "home visits per newborn in 42 days" },
              { k: "₹250", v: "per newborn, only when every visit is recorded" },
              { k: "10+", v: "registers an ASHA keeps today" },
            ].map((s, i) => (
              <div key={s.k} className={`rounded-[22px] border-2 border-dashed border-haldi/40 px-5 py-6 ${i % 2 ? "rotate-[0.6deg]" : "rotate-[-0.6deg]"}`}>
                <p className="display text-[38px] text-haldi">{s.k}</p>
                <p className="mt-1 text-[14px] text-white/70">{s.v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How */}
        <section id="kaise" className="relative overflow-hidden bg-lav">
          <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "url(/img/pattern.webp)", backgroundSize: "220px" }} />
          <div className="relative mx-auto max-w-[1200px] px-5 py-20 md:py-24">
            <div className="max-w-[760px]">
              <p className="hand text-[22px] text-saffron-2">कैसे काम करता है · how a visit works</p>
              <h2 className="display mt-2 text-[40px] text-ink md:text-[54px]">फ़ॉर्म नहीं, दो मिनट की बातचीत।</h2>
              <p className="mt-3 text-[18px] text-ink-2">The AI only listens and fills fields. Whether a baby is in danger is decided by fixed rules from the national guidelines, the same way every time.</p>
            </div>
            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {STEPS.map((s, i) => (
                <li key={s.n} className={`rounded-[24px] border border-line bg-card p-5 shadow-[0_14px_30px_-22px_rgba(74,52,38,0.5)] ${i % 2 ? "lg:translate-y-6" : ""}`}>
                  <div className="flex items-center justify-between">
                    <span className="display text-[26px] text-saffron">{s.n}</span>
                  </div>
                  <img src={s.img} alt="" className="mx-auto mt-1 h-[132px] w-[132px] object-contain mix-blend-multiply" />
                  <h3 className="display mt-2 text-[21px] leading-snug text-ink">{s.hi}</h3>
                  <p className="text-[13.5px] font-semibold text-mute">{s.en}</p>
                  <p className="hand mt-3 rounded-xl bg-saffron-soft px-3 py-2 text-[17px] leading-snug text-saffron-2">{s.say}</p>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Rules as a register page */}
        <section id="niyam" className="paper-tex">
          <div className="mx-auto max-w-[1200px] px-5 py-20 md:py-24">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="hand text-[22px] text-danger">ख़तरे के लक्षण · danger signs</p>
                <h2 className="display mt-2 text-[40px] text-ink md:text-[54px]">AI तय नहीं करता। ये नियम करते हैं।</h2>
              </div>
              <p className="max-w-[420px] text-[15.5px] text-mute">Thresholds follow the national Home Based Newborn Care guidelines (MoHFW, 2011, revised 2014) and the ASHA HBNC module. Any “refer” sign raises a full-screen alert with a one-tap call.</p>
            </div>
            <div className="ledger relative mt-10 overflow-hidden rounded-[18px] border border-line shadow-[0_20px_50px_-30px_rgba(74,52,38,0.55)]">
              <div className="absolute inset-y-0 left-[54px] w-[2px] bg-danger/45" />
              <div className="grid grid-cols-[54px_1.3fr_0.7fr_1.4fr] items-end border-b-2 border-navy/25 px-0 pb-2 pt-5 text-[13px] font-semibold uppercase tracking-wider text-navy/70">
                <span className="text-center">#</span>
                <span className="pl-5">लक्षण · Sign</span>
                <span>किसके लिए</span>
                <span>कब · Triggers when</span>
              </div>
              {RULE_TABLE.map((r, i) => (
                <div key={r.id} className="grid h-[52px] grid-cols-[54px_1.3fr_0.7fr_1.4fr] items-center text-[16px]">
                  <span className="hand text-center text-[17px] text-danger">{i + 1}</span>
                  <span className="pl-5 font-semibold text-ink">
                    {r.hi} <span className="ml-1 font-normal text-mute">· {r.en}</span>
                  </span>
                  <span className="text-ink-2">{r.who === "baby" ? "नवजात" : "माँ"}</span>
                  <span className="hand text-[18px] text-navy">{r.threshold}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Field */}
        <section id="gaon" className="bg-paper-2">
          <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-20 md:grid-cols-[0.85fr_1.15fr] md:py-24">
            <div>
              <p className="hand text-[22px] text-ok">गाँव के लिए बना · built for the field</p>
              <h2 className="display mt-2 text-[40px] text-ink md:text-[50px]">बहराइच के आँगन के लिए, स्टेज के लिए नहीं।</h2>
              <div className="mt-8 overflow-hidden rounded-[26px] border-4 border-card shadow-[0_24px_50px_-30px_rgba(74,52,38,0.6)]">
                <img src="/img/kit-flatlay.webp" alt="An ASHA home-visit kit on a block-print durrie: thermometer, newborn weighing sling, health card, phone, steel tumbler" className="block w-full" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {ROBUST.map((r, i) => (
                <div key={r.t} className="kantha rounded-[22px] bg-card p-6">
                  <span className="display text-[22px] text-saffron">{["०१", "०२", "०३", "०४", "०५", "०६"][i]}</span>
                  <h3 className="display mt-1 text-[22px] text-ink">{r.hi}</h3>
                  <p className="text-[13.5px] font-semibold text-mute">{r.t}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{r.b}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden bg-navy text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[52px]" style={{ backgroundColor: "#f8eedb", backgroundImage: "url(/img/weave-strip.webp)", backgroundSize: "auto 100%", backgroundRepeat: "repeat-x", backgroundPosition: "center top" }} />
          <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-6 px-5 pb-20 pt-28 text-center">
            <p className="hand text-[24px] text-haldi">आज़माइए · try it</p>
            <h2 className="display text-[42px] md:text-[60px]">एक विज़िट बोलिए। कार्ड भरता देखिए।</h2>
            <p className="text-white/75">Chrome on Android or desktop works best. Allow the microphone when asked.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/app?demo=1" className="rounded-full bg-saffron px-7 py-3 text-[16px] font-semibold text-white transition hover:bg-saffron-2">
                ▶ डेमो विज़िट चलाएँ
              </Link>
              <Link href="/app" className="rounded-full border border-white/35 px-7 py-3 text-[16px] font-medium text-white/90 transition hover:bg-white/10">
                ऐप खोलें
              </Link>
            </div>
            <p className="display mt-6 text-[30px] text-haldi">हर घर भेंट, बस बोलकर।</p>
          </div>
        </section>
      </main>

      <footer className="paper-tex border-t border-line">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-12 text-[14px] text-mute md:grid-cols-[1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[440px]">Independent prototype built for the India Runs on Voice hackathon. Not connected to NHM, the RCH portal, any state health department, or 108. All newborns, mothers and places in the app are sample data. Illustrations show objects and places only.</p>
          </div>
          <div>
            <p className="font-semibold text-ink-2">Sources</p>
            <ul className="mt-3 space-y-1.5">
              <li>National Health Mission, Home Based Newborn Care programme (2011, revised 2014)</li>
              <li>NHSRC, Handbook for ASHA Facilitators; ASHA HBNC training module</li>
              <li>Community health worker payment processes in two Indian states, Health Policy and Planning (2025)</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
