import type { Lang } from "@/lib/lang";

export type { Lang };

type M = Record<Lang, string>;

const D = {
  today: { hi: "आज", en: "Today", ur: "آج", bn: "আজ", mr: "आज" },
  visit: { hi: "भेंट", en: "Visit", ur: "وزٹ", bn: "ভিজিট", mr: "भेट" },
  claims: { hi: "₹250", en: "₹250", ur: "₹250", bn: "₹250", mr: "₹250" },
  todaysVisits: { hi: "आज के विज़िट", en: "Today’s visits", ur: "آج کے وزٹ", bn: "আজকের ভিজিট", mr: "आजच्या भेटी" },
  upcoming: { hi: "आने वाले", en: "Coming up", ur: "آنے والے", bn: "আসন্ন", mr: "पुढील" },
  due: { hi: "आज", en: "Due today", ur: "آج", bn: "আজ", mr: "आज" },
  overdue: { hi: "छूट गया", en: "Overdue", ur: "چھوٹ گیا", bn: "বাদ পড়েছে", mr: "चुकली" },
  listening: { hi: "सुन रही हूँ…", en: "Listening…", ur: "سن رہی ہوں…", bn: "শুনছি…", mr: "ऐकत आहे…" },
  processing: { hi: "समझ रही हूँ…", en: "Understanding…", ur: "سمجھ رہی ہوں…", bn: "বুঝছি…", mr: "समजून घेत आहे…" },
  speaking: { hi: "बोल रही हूँ…", en: "Speaking…", ur: "بول رہی ہوں…", bn: "বলছি…", mr: "बोलत आहे…" },
  tapToSpeak: { hi: "दबाकर बोलिए", en: "Tap and speak", ur: "دبا کر بولیے", bn: "টিপে বলুন", mr: "दाबून बोला" },
  typeInstead: { hi: "या यहाँ लिखिए", en: "Or type here", ur: "یا یہاں لکھیے", bn: "অথবা এখানে লিখুন", mr: "किंवा इथे लिहा" },
  send: { hi: "भेजें", en: "Send", ur: "بھیجیں", bn: "পাঠান", mr: "पाठवा" },
  card: { hi: "एचबीएनसी विज़िट कार्ड", en: "HBNC visit card", ur: "ایچ بی این سی وزٹ کارڈ", bn: "এইচবিএনসি ভিজিট কার্ড", mr: "एचबीएनसी भेट कार्ड" },
  baby: { hi: "नवजात", en: "Newborn", ur: "نومولود", bn: "নবজাতক", mr: "नवजात" },
  mother: { hi: "माँ", en: "Mother", ur: "ماں", bn: "মা", mr: "आई" },
  heard: { hi: "सुना", en: "Heard", ur: "سنا", bn: "শোনা", mr: "ऐकले" },
  confirmed: { hi: "पक्का", en: "Confirmed", ur: "پکا", bn: "নিশ্চিত", mr: "पक्के" },
  skipped: { hi: "नहीं देखा", en: "Not checked", ur: "نہیں دیکھا", bn: "দেখা হয়নি", mr: "पाहिले नाही" },
  savedOnPhone: { hi: "फ़ोन पर सेव", en: "Saved on phone", ur: "فون پر محفوظ", bn: "ফোনে সেভ", mr: "फोनवर सेव" },
  willSync: { hi: "नेटवर्क आते ही भेज देंगे", en: "will send when network returns", ur: "نیٹ ورک آتے ہی بھیج دیں گے", bn: "নেটওয়ার্ক এলেই পাঠাব", mr: "नेटवर्क आल्यावर पाठवू" },
  refer: { hi: "आज ही रेफ़र करें", en: "Refer today", ur: "آج ہی ریفر کریں", bn: "আজই রেফার করুন", mr: "आजच रेफर करा" },
  callAnm: { hi: "एएनएम को कॉल", en: "Call ANM", ur: "اے این ایم کو کال", bn: "এএনএম-কে কল", mr: "एएनएमला कॉल" },
  call108: { hi: "108 बुलाएँ", en: "Call 108", ur: "108 بلائیں", bn: "108 ডাকুন", mr: "108 बोलवा" },
  allClear: { hi: "कोई ख़तरे का लक्षण नहीं", en: "No danger signs", ur: "کوئی خطرے کی علامت نہیں", bn: "কোনো বিপদের লক্ষণ নেই", mr: "धोक्याचे लक्षण नाही" },
  claimReady: { hi: "क्लेम तैयार", en: "Claim ready", ur: "کلیم تیار", bn: "ক্লেম তৈরি", mr: "क्लेम तयार" },
  claimPaid: { hi: "मिल गया", en: "Paid", ur: "مل گیا", bn: "পাওয়া গেছে", mr: "मिळाले" },
  claimSubmitted: { hi: "एएनएम को भेजा", en: "Sent to ANM", ur: "اے این ایم کو بھیجا", bn: "এএনএম-কে পাঠানো", mr: "एएनएमला पाठवले" },
  claimAtRisk: { hi: "विज़िट छूटा: क्लेम ख़तरे में", en: "Visit missed: claim at risk", ur: "وزٹ چھوٹا: کلیم خطرے میں", bn: "ভিজিট বাদ: ক্লেম ঝুঁকিতে", mr: "भेट चुकली: क्लेम धोक्यात" },
  inProgress: { hi: "चल रहा है", en: "In progress", ur: "جاری ہے", bn: "চলছে", mr: "सुरू आहे" },
  readyToClaim: { hi: "क्लेम के लिए तैयार", en: "Ready to claim", ur: "کلیم کے لیے تیار", bn: "ক্লেমের জন্য তৈরি", mr: "क्लेमसाठी तयार" },
  hearSummary: { hi: "सारांश सुनें", en: "Hear summary", ur: "خلاصہ سنیں", bn: "সারাংশ শুনুন", mr: "सारांश ऐका" },
  sendToAnm: { hi: "एएनएम को भेजें", en: "Send to ANM", ur: "اے این ایم کو بھیجیں", bn: "এএনএম-কে পাঠান", mr: "एएनएमला पाठवा" },
  playDemo: { hi: "डेमो विज़िट चलाएँ", en: "Play demo visit", ur: "ڈیمو وزٹ چلائیں", bn: "ডেমো ভিজিট চালান", mr: "डेमो भेट चालवा" },
  sample: { hi: "नमूना डेटा", en: "Sample data", ur: "نمونہ ڈیٹا", bn: "নমুনা ডেটা", mr: "नमुना डेटा" },
  checkingVoice: { hi: "आवाज़ जाँच रहे हैं…", en: "Checking voice…", ur: "آواز جانچ رہے ہیں…", bn: "ভয়েস যাচাই হচ্ছে…", mr: "आवाज तपासत आहे…" },
  openaiVoice: { hi: "OpenAI आवाज़", en: "OpenAI voice", ur: "OpenAI آواز", bn: "OpenAI ভয়েস", mr: "OpenAI आवाज" },
  browserVoice: { hi: "ब्राउज़र आवाज़ · बिना AI key", en: "Browser voice · no AI key", ur: "براؤزر آواز · بغیر AI key", bn: "ব্রাউজার ভয়েস · AI key ছাড়া", mr: "ब्राउझर आवाज · AI key शिवाय" },
  online: { hi: "ऑनलाइन", en: "Online", ur: "آن لائن", bn: "অনলাইন", mr: "ऑनलाइन" },
  offline: { hi: "ऑफ़लाइन", en: "Offline", ur: "آف لائن", bn: "অফলাইন", mr: "ऑफलाइन" },
  startVisit: { hi: "विज़िट शुरू करें", en: "Start a visit", ur: "وزٹ شروع کریں", bn: "ভিজিট শুরু করুন", mr: "भेट सुरू करा" },
  tapMicSay: { hi: "माइक दबाइए, बच्चे का नाम बोलिए।", en: "Tap the mic and say who you’re visiting.", ur: "مائیک دبائیے، بچے کا نام بولیے۔", bn: "মাইক টিপে বাচ্চার নাম বলুন।", mr: "माइक दाबा, बाळाचे नाव सांगा." },
  example: { hi: "“सुनीता के बच्चे का तीसरा विज़िट”", en: "“Sunita’s baby, third visit”", ur: "”سنیتا کے بچے کا تیسرا وزٹ“", bn: "“সুনীতার বাচ্চার তৃতীয় ভিজিট”", mr: "“सुनीताच्या बाळाची तिसरी भेट”" },
  close: { hi: "बंद", en: "Close", ur: "بند", bn: "বন্ধ", mr: "बंद" },
  countBreathsTitle: { hi: "साँस गिनिए", en: "Count breaths", ur: "سانس گنیے", bn: "শ্বাস গুনুন", mr: "श्वास मोजा" },
  eyesOnChest: { hi: "बच्चे की छाती देखिए", en: "Eyes on the baby’s chest", ur: "بچے کا سینہ دیکھیے", bn: "বাচ্চার বুকের দিকে তাকান", mr: "बाळाच्या छातीकडे पाहा" },
  doneCounting: { hi: "गिनती पूरी", en: "Done counting", ur: "گنتی پوری", bn: "গোনা শেষ", mr: "मोजणी पूर्ण" },
  allWell: { hi: "माँ और बच्चा ठीक हैं।", en: "Mother and baby are well.", ur: "ماں اور بچہ ٹھیک ہیں۔", bn: "মা আর বাচ্চা ভালো আছে।", mr: "आई आणि बाळ ठीक आहेत." },
  dangerSign: { hi: "ख़तरे का लक्षण", en: "Danger sign", ur: "خطرے کی علامت", bn: "বিপদের লক্ষণ", mr: "धोक्याचे लक्षण" },
  takeToPhc: { hi: "आज ही पीएचसी ले जाएँ।", en: "Take to the PHC today.", ur: "آج ہی پی ایچ سی لے جائیں۔", bn: "আজই পিএইচসি-তে নিয়ে যান।", mr: "आजच पीएचसीमध्ये न्या." },
  rulesNotAi: { hi: "तय नियमों से, AI से नहीं।", en: "Decided by fixed HBNC rules, not by AI.", ur: "طے شدہ قواعد سے، AI سے نہیں۔", bn: "নির্দিষ্ট নিয়মে, AI দিয়ে নয়।", mr: "ठरलेल्या नियमांनी, AI ने नाही." },
  advice: { hi: "सलाह", en: "Advice", ur: "مشورہ", bn: "পরামর্শ", mr: "सल्ला" },
  referralSlip: { hi: "रेफ़रल पर्ची", en: "Referral slip", ur: "ریفرل پرچی", bn: "রেফারেল স্লিপ", mr: "रेफरल चिठ्ठी" },
  tapToChoose: { hi: "बटन दबाकर चुनिए", en: "Tap to choose", ur: "بٹن دبا کر چنیے", bn: "বোতাম টিপে বেছে নিন", mr: "बटण दाबून निवडा" },
  typeNumber: { hi: "नीचे बॉक्स में संख्या लिखिए।", en: "Type the number in the box below.", ur: "نیچے خانے میں نمبر لکھیے۔", bn: "নিচের বাক্সে সংখ্যা লিখুন।", mr: "खालच्या बॉक्समध्ये संख्या लिहा." },
  everyVisit: { hi: "बच्चों के सारे विज़िट पूरे", en: "newborns with every visit recorded", ur: "بچوں کے سارے وزٹ پورے", bn: "বাচ্চার সব ভিজিট সম্পূর্ণ", mr: "बाळांच्या सर्व भेटी पूर्ण" },
  each: { hi: "प्रति बच्चा", en: "each", ur: "فی بچہ", bn: "প্রতি বাচ্চা", mr: "प्रति बाळ" },
  atRiskMissed: { hi: "क्लेम ख़तरे में", en: "at risk from a missed visit", ur: "کلیم خطرے میں", bn: "ক্লেম ঝুঁকিতে", mr: "क्लेम धोक्यात" },
  visits: { hi: "विज़िट", en: "visits", ur: "وزٹ", bn: "ভিজিট", mr: "भेटी" },
  homeBirth: { hi: "घर पर जन्म", en: "home birth", ur: "گھر پر پیدائش", bn: "বাড়িতে জন্ম", mr: "घरी जन्म" },
  instBirth: { hi: "अस्पताल में जन्म", en: "institutional birth", ur: "اسپتال میں پیدائش", bn: "হাসপাতালে জন্ম", mr: "रुग्णालयात जन्म" },
  demoNote: { hi: "डेमो में आशा के जवाब नकली हैं। बाकी सब असली चलता है।", en: "In the demo, the ASHA’s replies are simulated. Everything else runs for real.", ur: "ڈیمو میں آشا کے جواب فرضی ہیں۔ باقی سب اصلی چلتا ہے۔", bn: "ডেমোতে আশার উত্তর নকল। বাকি সব সত্যি চলে।", mr: "डेमोमध्ये आशाची उत्तरे नकली आहेत. बाकी सर्व खरे चालते." },
  resetSample: { hi: "नमूना डेटा रीसेट करें", en: "Reset sample data", ur: "نمونہ ڈیٹا ری سیٹ کریں", bn: "নমুনা ডেটা রিসেট করুন", mr: "नमुना डेटा रीसेट करा" },
  shareAnm: { hi: "ANM को WhatsApp करें", en: "WhatsApp the ANM", ur: "اے این ایم کو واٹس ایپ", bn: "এএনএম-কে WhatsApp", mr: "एएनएमला WhatsApp" },
  hearBriefing: { hi: "आज का हाल सुनें", en: "Hear today’s plan", ur: "آج کا حال سنیں", bn: "আজকের কাজ শুনুন", mr: "आजचे काम ऐका" },
  card3d: { hi: "3D कार्ड", en: "3D card", ur: "3D کارڈ", bn: "3D কার্ড", mr: "3D कार्ड" },
  flatCard: { hi: "सादा कार्ड", en: "Flat card", ur: "سادہ کارڈ", bn: "সাধারণ কার্ড", mr: "साधे कार्ड" },
} satisfies Record<string, M>;

export type TKey = keyof typeof D;
export const t = (k: TKey, lang: Lang) => D[k][lang];

export function waitingSync(n: number, lang: Lang) {
  return { hi: ` · ${n} भेजना बाकी`, en: ` · ${n} waiting to sync`, ur: ` · ${n} بھیجنا باقی`, bn: ` · ${n}টি পাঠানো বাকি`, mr: ` · ${n} पाठवायचे बाकी` }[lang];
}
export function visitsDueNow(n: number, lang: Lang) {
  return { hi: `${n} विज़िट अभी करने हैं`, en: n === 1 ? "1 visit due now" : `${n} visits due now`, ur: `${n} وزٹ ابھی کرنے ہیں`, bn: `${n}টি ভিজিট এখন বাকি`, mr: `${n} भेटी आता करायच्या आहेत` }[lang];
}
export function dayLabel(d: number, lang: Lang) {
  return { hi: `दिन ${d}`, en: `Day ${d}`, ur: `دن ${d}`, bn: `${d} দিন`, mr: `दिवस ${d}` }[lang];
}
export function nthVisit(n: number, lang: Lang) {
  const en = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th"][n] ?? `${n}th`;
  return { hi: `${n}वाँ विज़िट`, en: `${en} visit`, ur: `${n}واں وزٹ`, bn: `${n} নম্বর ভিজিট`, mr: `${n}वी भेट` }[lang];
}
export function claimProgress(done: number, total: number, rs: number, lang: Lang) {
  if (done >= total) return { hi: `सारे विज़िट पूरे। ₹${rs} क्लेम तैयार।`, en: `All visits done. ₹${rs} claim ready.`, ur: `سارے وزٹ پورے۔ ₹${rs} کلیم تیار۔`, bn: `সব ভিজিট সম্পূর্ণ। ₹${rs} ক্লেম তৈরি।`, mr: `सर्व भेटी पूर्ण. ₹${rs} क्लेम तयार.` }[lang];
  const r = total - done;
  return { hi: `${total} में से ${done} विज़िट पूरे। ${r} और, फिर ₹${rs} क्लेम तैयार।`, en: `${done} of ${total} visits done. ${r} more, then the ₹${rs} claim is ready.`, ur: `${total} میں سے ${done} وزٹ پورے۔ ${r} اور، پھر ₹${rs} کلیم تیار۔`, bn: `${total}টির মধ্যে ${done}টি ভিজিট সম্পূর্ণ। আর ${r}টি, তারপর ₹${rs} ক্লেম তৈরি।`, mr: `${total} पैकी ${done} भेटी पूर्ण. अजून ${r}, मग ₹${rs} क्लेम तयार.` }[lang];
}
