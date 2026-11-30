// Five languages for the whole voice flow: what the app says, what it shows,
// and how it reads each field back. Translations are drafted and should be
// reviewed by native speakers before any field use.

import type { FieldKey } from "./card";

export type Lang = "hi" | "en" | "ur" | "bn" | "mr";

export interface LangInfo {
  code: Lang;
  native: string;
  english: string;
  locale: string; // speech recognition and voices
  rtl: boolean;
  tts: string; // language name for the TTS voice instruction
}

export const LANGS: LangInfo[] = [
  { code: "hi", native: "हिंदी", english: "Hindi", locale: "hi-IN", rtl: false, tts: "Hindi" },
  { code: "ur", native: "اردو", english: "Urdu", locale: "ur-IN", rtl: true, tts: "Urdu" },
  { code: "bn", native: "বাংলা", english: "Bengali", locale: "bn-IN", rtl: false, tts: "Bengali" },
  { code: "mr", native: "मराठी", english: "Marathi", locale: "mr-IN", rtl: false, tts: "Marathi" },
  { code: "en", native: "English", english: "English", locale: "en-IN", rtl: false, tts: "Indian English" },
];

export const LANG_BY_CODE = Object.fromEntries(LANGS.map((l) => [l.code, l])) as Record<Lang, LangInfo>;

type Msg = Record<Lang, string>;

/** Fixed spoken and shown lines. */
export const SAY = {
  whoVisit: { hi: "किस बच्चे का विज़िट है?", en: "Which baby are you visiting?", ur: "کس بچے کا وزٹ ہے؟", bn: "কোন বাচ্চার ভিজিট?", mr: "कोणत्या बाळाची भेट आहे?" },
  whoVisitHint: {
    hi: "किस बच्चे का विज़िट है? जैसे: ‘सुनीता के बच्चे का तीसरा विज़िट’।",
    en: "Which baby are you visiting? For example: “Sunita’s baby, third visit.”",
    ur: "کس بچے کا وزٹ ہے؟ جیسے: ’سنیتا کے بچے کا تیسرا وزٹ‘۔",
    bn: "কোন বাচ্চার ভিজিট? যেমন: ‘সুনীতার বাচ্চার তৃতীয় ভিজিট’।",
    mr: "कोणत्या बाळाची भेट आहे? उदा.: ‘सुनीताच्या बाळाची तिसरी भेट’.",
  },
  nameNotFound: { hi: "यह नाम सूची में नहीं मिला। माँ का नाम फिर से बोलिए।", en: "That name isn’t on the list. Please say the mother’s name again.", ur: "یہ نام فہرست میں نہیں ملا۔ ماں کا نام پھر سے بولیے۔", bn: "এই নাম তালিকায় পাওয়া গেল না। মায়ের নাম আবার বলুন।", mr: "हे नाव यादीत सापडले नाही. आईचे नाव पुन्हा सांगा." },
  narrateStart: { hi: "अब विज़िट के बारे में बोलिए। साँस गिनने के लिए पहले ‘साँस गिनो’ बोलिए।", en: "Now describe the visit. To count breaths, first say “count breaths”.", ur: "اب وزٹ کے بارے میں بولیے۔ سانس گننے کے لیے پہلے ’سانس گنو‘ بولیے۔", bn: "এবার ভিজিটের কথা বলুন। শ্বাস গুনতে আগে ‘শ্বাস গোনো’ বলুন।", mr: "आता भेटीबद्दल सांगा. श्वास मोजण्यासाठी आधी ‘श्वास मोजा’ म्हणा." },
  narrateRest: { hi: "अब बाकी विज़िट बोलिए: तापमान, दूध, नाल, और माँ का हाल।", en: "Now tell me the rest: temperature, feeding, cord, and how the mother is.", ur: "اب باقی وزٹ بولیے: درجۂ حرارت، دودھ، نال، اور ماں کا حال۔", bn: "এবার বাকিটা বলুন: তাপমাত্রা, দুধ খাওয়া, নাড়ি, আর মায়ের অবস্থা।", mr: "आता बाकीचे सांगा: तापमान, दूध पिणे, नाळ आणि आईची तब्येत." },
  nothing: { hi: "कोई जानकारी समझ नहीं आई। तापमान, साँस, दूध और नाल के बारे में बोलिए।", en: "I didn’t catch any details. Tell me the temperature, breathing, feeding and cord.", ur: "کوئی معلومات سمجھ نہیں آئی۔ درجۂ حرارت، سانس، دودھ اور نال کے بارے میں بولیے۔", bn: "কোনো তথ্য বোঝা গেল না। তাপমাত্রা, শ্বাস, দুধ আর নাড়ির কথা বলুন।", mr: "काहीच माहिती समजली नाही. तापमान, श्वास, दूध आणि नाळ याबद्दल सांगा." },
  breathStart: { hi: "एक मिनट तक साँस गिनिए। शुरू।", en: "Count breaths for one minute. Start.", ur: "ایک منٹ تک سانس گنیے۔ شروع۔", bn: "এক মিনিট শ্বাস গুনুন। শুরু।", mr: "एक मिनिट श्वास मोजा. सुरू." },
  half: { hi: "तीस सेकंड।", en: "Thirty seconds.", ur: "تیس سیکنڈ۔", bn: "তিরিশ সেকেন্ড।", mr: "तीस सेकंद." },
  breathAsk: { hi: "बस। कितनी साँस गिनीं?", en: "Stop. How many breaths?", ur: "بس۔ کتنی سانسیں گنیں؟", bn: "ব্যস। কতবার শ্বাস গুনলেন?", mr: "झालं. किती श्वास मोजले?" },
  processing: { hi: "समझ रही हूँ…", en: "Understanding…", ur: "سمجھ رہی ہوں…", bn: "বুঝছি…", mr: "समजून घेत आहे…" },
  confirmAll: { hi: "सब सही है? ‘हाँ’ बोलिए, या जो गलत है वह सुधारिए।", en: "Is everything right? Say “yes”, or correct what’s wrong.", ur: "سب صحیح ہے؟ ’ہاں‘ بولیے، یا جو غلط ہے اسے درست کیجیے۔", bn: "সব ঠিক আছে? ‘হ্যাঁ’ বলুন, বা যেটা ভুল সেটা ঠিক করুন।", mr: "सगळं बरोबर आहे का? ‘हो’ म्हणा, किंवा जे चुकीचं आहे ते दुरुस्त करा." },
  notUnderstoodFix: { hi: "समझ नहीं आया। ‘हाँ’ बोलिए, या गलत चीज़ का नाम और सही मान बोलिए।", en: "I didn’t understand. Say “yes”, or say the field and the right value.", ur: "سمجھ نہیں آیا۔ ’ہاں‘ بولیے، یا غلط چیز کا نام اور صحیح قیمت بولیے۔", bn: "বুঝতে পারিনি। ‘হ্যাঁ’ বলুন, বা ভুল জিনিসের নাম আর ঠিক মান বলুন।", mr: "समजलं नाही. ‘हो’ म्हणा, किंवा चुकीच्या गोष्टीचं नाव आणि योग्य मूल्य सांगा." },
  notUnderstood: { hi: "समझ नहीं आया।", en: "I didn’t understand.", ur: "سمجھ نہیں آیا۔", bn: "বুঝতে পারিনি।", mr: "समजलं नाही." },
  ok: { hi: "ठीक।", en: "Okay.", ur: "ٹھیک۔", bn: "ঠিক আছে।", mr: "ठीक." },
  unclear1: { hi: "आवाज़ साफ़ नहीं आई। फ़ोन थोड़ा पास लाकर फिर से बोलिए।", en: "I couldn’t hear clearly. Bring the phone a little closer and speak again.", ur: "آواز صاف نہیں آئی۔ فون تھوڑا قریب لا کر پھر سے بولیے۔", bn: "আওয়াজ পরিষ্কার এল না। ফোনটা একটু কাছে এনে আবার বলুন।", mr: "आवाज स्पष्ट आला नाही. फोन थोडा जवळ आणून पुन्हा बोला." },
  unclear2: { hi: "आवाज़ साफ़ नहीं आई। नीचे बटन दबाकर या लिखकर जवाब दीजिए।", en: "I couldn’t hear clearly. Tap a button or type your answer below.", ur: "آواز صاف نہیں آئی۔ نیچے بٹن دبا کر یا لکھ کر جواب دیجیے۔", bn: "আওয়াজ পরিষ্কার এল না। নিচের বোতাম টিপে বা লিখে উত্তর দিন।", mr: "आवाज स्पष्ट आला नाही. खालचे बटण दाबून किंवा लिहून उत्तर द्या." },
  micDenied: { hi: "माइक्रोफ़ोन की अनुमति नहीं मिली। नीचे लिखकर या बटन दबाकर जवाब दीजिए।", en: "Microphone permission was not given. Type or tap your answer below.", ur: "مائیکروفون کی اجازت نہیں ملی۔ نیچے لکھ کر یا بٹن دبا کر جواب دیجیے۔", bn: "মাইক্রোফোনের অনুমতি পাওয়া যায়নি। নিচে লিখে বা বোতাম টিপে উত্তর দিন।", mr: "मायक्रोफोनची परवानगी मिळाली नाही. खाली लिहून किंवा बटण दाबून उत्तर द्या." },
  again: { hi: "फिर से बोलिए।", en: "Please say that again.", ur: "پھر سے بولیے۔", bn: "আবার বলুন।", mr: "पुन्हा बोला." },
  allClear: { hi: "सब ठीक है। कोई ख़तरे का लक्षण नहीं मिला।", en: "All clear. No danger signs found.", ur: "سب ٹھیک ہے۔ کوئی خطرے کی علامت نہیں ملی۔", bn: "সব ঠিক আছে। কোনো বিপদের লক্ষণ পাওয়া যায়নি।", mr: "सगळं ठीक आहे. धोक्याचे कोणतेही लक्षण आढळले नाही." },
  yes: { hi: "हाँ", en: "yes", ur: "ہاں", bn: "হ্যাঁ", mr: "हो" },
  no: { hi: "नहीं", en: "no", ur: "نہیں", bn: "না", mr: "नाही" },
  dontKnow: { hi: "पता नहीं", en: "don’t know", ur: "پتا نہیں", bn: "জানি না", mr: "माहीत नाही" },
  countBreaths: { hi: "साँस गिनो", en: "count breaths", ur: "سانس گنو", bn: "শ্বাস গোনো", mr: "श्वास मोजा" },
  repeat: { hi: "दोबारा", en: "repeat", ur: "دوبارہ", bn: "আবার", mr: "पुन्हा" },
  rest: { hi: "बाकी", en: "Also", ur: "باقی", bn: "বাকি", mr: "बाकी" },
} satisfies Record<string, Msg>;

export type SayKey = keyof typeof SAY;
export const say = (k: SayKey, lang: Lang) => SAY[k][lang];

const ORD: Record<Lang, string[]> = {
  hi: ["", "पहला", "दूसरा", "तीसरा", "चौथा", "पाँचवाँ", "छठा", "सातवाँ"],
  en: ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh"],
  ur: ["", "پہلا", "دوسرا", "تیسرا", "چوتھا", "پانچواں", "چھٹا", "ساتواں"],
  bn: ["", "প্রথম", "দ্বিতীয়", "তৃতীয়", "চতুর্থ", "পঞ্চম", "ষষ্ঠ", "সপ্তম"],
  mr: ["", "पहिली", "दुसरी", "तिसरी", "चौथी", "पाचवी", "सहावी", "सातवी"],
};
export const ordinal = (n: number, lang: Lang) => ORD[lang][n] ?? String(n);

export function babyOf(name: string, lang: Lang) {
  return { hi: `${name} का बच्चा`, en: `${name}’s baby`, ur: `${name} کا بچہ`, bn: `${name}-এর বাচ্চা`, mr: `${name} यांचे बाळ` }[lang];
}

export function confirmStart(mother: string, village: string, day: number, idx: number, lang: Lang) {
  const o = ordinal(idx, lang);
  return {
    hi: `${mother}, ${village}। दिन ${day} का ${o} विज़िट। शुरू करें?`,
    en: `${mother}, ${village}. Day ${day}, ${o} visit. Shall we start?`,
    ur: `${mother}، ${village}۔ دن ${day} کا ${o} وزٹ۔ شروع کریں؟`,
    bn: `${mother}, ${village}। ${day} দিনের ${o} ভিজিট। শুরু করব?`,
    mr: `${mother}, ${village}. ${day}व्या दिवसाची ${o} भेट. सुरू करायची?`,
  }[lang];
}

export function allVisitsDone(name: string, lang: Lang) {
  return { hi: `${name} के बच्चे के सारे विज़िट हो चुके हैं।`, en: `All visits for ${name}’s baby are done.`, ur: `${name} کے بچے کے سارے وزٹ ہو چکے ہیں۔`, bn: `${name}-এর বাচ্চার সব ভিজিট হয়ে গেছে।`, mr: `${name} यांच्या बाळाच्या सर्व भेटी झाल्या आहेत.` }[lang];
}

export function breathOk(n: number, lang: Lang) {
  return { hi: `साँस ${n}। फिर से: ${n}।`, en: `Breaths ${n}. Again: ${n}.`, ur: `سانس ${n}۔ پھر سے: ${n}۔`, bn: `শ্বাস ${n}। আবার: ${n}।`, mr: `श्वास ${n}. पुन्हा: ${n}.` }[lang];
}

export function claimLine(total: number, done: number, rs: number, lang: Lang) {
  const rem = total - done;
  if (done >= total)
    return { hi: `${total} में से ${total} विज़िट पूरे। ${rs} रुपये का क्लेम तैयार।`, en: `All ${total} visits done. The ${rs} rupee claim is ready.`, ur: `${total} میں سے ${total} وزٹ پورے۔ ${rs} روپے کا کلیم تیار۔`, bn: `${total}টির মধ্যে ${total}টি ভিজিট সম্পূর্ণ। ${rs} টাকার ক্লেম তৈরি।`, mr: `${total} पैकी ${total} भेटी पूर्ण. ${rs} रुपयांचा क्लेम तयार.` }[lang];
  return {
    hi: `${total} में से ${done} विज़िट पूरे। ${rem} और, फिर ${rs} रुपये का क्लेम तैयार।`,
    en: `${done} of ${total} visits done. ${rem} more, then the ${rs} rupee claim is ready.`,
    ur: `${total} میں سے ${done} وزٹ پورے۔ ${rem} اور، پھر ${rs} روپے کا کلیم تیار۔`,
    bn: `${total}টির মধ্যে ${done}টি ভিজিট সম্পূর্ণ। আর ${rem}টি, তারপর ${rs} টাকার ক্লেম তৈরি।`,
    mr: `${total} पैकी ${done} भेटी पूर्ण. अजून ${rem}, मग ${rs} रुपयांचा क्लेम तयार.`,
  }[lang];
}

export function claimSummary(ready: number, rs: number, atRisk: number, lang: Lang) {
  const base = { hi: `इस महीने ${ready} बच्चों के क्लेम तैयार। ${rs} रुपये।`, en: `This month, claims are ready for ${ready} babies. ${rs} rupees.`, ur: `اس مہینے ${ready} بچوں کے کلیم تیار۔ ${rs} روپے۔`, bn: `এই মাসে ${ready}টি বাচ্চার ক্লেম তৈরি। ${rs} টাকা।`, mr: `या महिन्यात ${ready} बाळांचे क्लेम तयार. ${rs} रुपये.` }[lang];
  if (!atRisk) return base;
  return base + " " + { hi: `${atRisk} बच्चों का एक विज़िट छूट गया है।`, en: `${atRisk} babies have a missed visit.`, ur: `${atRisk} بچوں کا ایک وزٹ چھوٹ گیا ہے۔`, bn: `${atRisk}টি বাচ্চার একটি ভিজিট বাদ পড়েছে।`, mr: `${atRisk} बाळांची एक भेट चुकली आहे.` }[lang];
}

export function claimsSent(n: number, lang: Lang) {
  return { hi: `${n} क्लेम एएनएम दीदी को भेज दिए।`, en: `${n} claims sent to the ANM.`, ur: `${n} کلیم اے این ایم باجی کو بھیج دیے۔`, bn: `${n}টি ক্লেম এএনএম দিদিকে পাঠানো হয়েছে।`, mr: `${n} क्लेम एएनएम ताईंना पाठवले.` }[lang];
}

export function referral(list: string, whom: "baby" | "mother" | "both", lang: Lang) {
  const w = {
    hi: { baby: "बच्चे को", mother: "माँ को", both: "माँ और बच्चे दोनों को" },
    en: { baby: "the baby", mother: "the mother", both: "both mother and baby" },
    ur: { baby: "بچے کو", mother: "ماں کو", both: "ماں اور بچے دونوں کو" },
    bn: { baby: "বাচ্চাকে", mother: "মাকে", both: "মা আর বাচ্চা দুজনকেই" },
    mr: { baby: "बाळाला", mother: "आईला", both: "आई आणि बाळ दोघांना" },
  }[lang][whom];
  return {
    hi: `ख़तरे का लक्षण: ${list}। ${w} आज ही पीएचसी ले जाइए। एएनएम दीदी को अभी फ़ोन कीजिए, या 108 बुलाइए।`,
    en: `Danger sign: ${list}. Take ${w} to the PHC today. Call the ANM now, or call 108.`,
    ur: `خطرے کی علامت: ${list}۔ ${w} آج ہی پی ایچ سی لے جائیے۔ اے این ایم باجی کو ابھی فون کیجیے، یا 108 بلائیے۔`,
    bn: `বিপদের লক্ষণ: ${list}। ${w} আজই পিএইচসি-তে নিয়ে যান। এএনএম দিদিকে এখনই ফোন করুন, বা 108 ডাকুন।`,
    mr: `धोक्याचे लक्षण: ${list}. ${w} आजच पीएचसीमध्ये घेऊन जा. एएनएम ताईंना आत्ता फोन करा, किंवा 108 बोलवा.`,
  }[lang];
}

export function advice(list: string, lang: Lang) {
  return {
    hi: `कोई ख़तरे का लक्षण नहीं। एक सलाह: ${list}। एएनएम दीदी को अगली मीटिंग में बताइए।`,
    en: `No danger signs. One piece of advice: ${list}. Tell the ANM at the next meeting.`,
    ur: `کوئی خطرے کی علامت نہیں۔ ایک مشورہ: ${list}۔ اے این ایم باجی کو اگلی میٹنگ میں بتائیے۔`,
    bn: `কোনো বিপদের লক্ষণ নেই। একটি পরামর্শ: ${list}। পরের মিটিংয়ে এএনএম দিদিকে জানান।`,
    mr: `धोक्याचे लक्षण नाही. एक सल्ला: ${list}. पुढच्या बैठकीत एएनएम ताईंना सांगा.`,
  }[lang];
}

/** Field label (shown and spoken) and the question asked when it is missing. */
export const FIELD_TEXT: Record<FieldKey, Record<Lang, { label: string; ask: string }>> = {
  tempC: {
    hi: { label: "तापमान", ask: "बच्चे का तापमान कितना है?" },
    en: { label: "Temperature", ask: "What is the baby’s temperature?" },
    ur: { label: "درجۂ حرارت", ask: "بچے کا درجۂ حرارت کتنا ہے؟" },
    bn: { label: "তাপমাত্রা", ask: "বাচ্চার তাপমাত্রা কত?" },
    mr: { label: "तापमान", ask: "बाळाचे तापमान किती आहे?" },
  },
  breaths: {
    hi: { label: "साँस", ask: "एक मिनट में साँस कितनी बार? ‘साँस गिनो’ बोलें तो टाइमर चलेगा।" },
    en: { label: "Breathing", ask: "How many breaths in one minute? Say “count breaths” to start the timer." },
    ur: { label: "سانس", ask: "ایک منٹ میں سانس کتنی بار؟ ’سانس گنو‘ بولیں تو ٹائمر چلے گا۔" },
    bn: { label: "শ্বাস", ask: "এক মিনিটে কতবার শ্বাস? ‘শ্বাস গোনো’ বললে টাইমার চলবে।" },
    mr: { label: "श्वास", ask: "एका मिनिटात किती श्वास? ‘श्वास मोजा’ म्हटले तर टायमर सुरू होईल." },
  },
  feeding: {
    hi: { label: "दूध पीना", ask: "बच्चा दूध ठीक से पी रहा है?" },
    en: { label: "Feeding", ask: "Is the baby feeding well?" },
    ur: { label: "دودھ پینا", ask: "بچہ دودھ ٹھیک سے پی رہا ہے؟" },
    bn: { label: "দুধ খাওয়া", ask: "বাচ্চা ঠিকমতো দুধ খাচ্ছে?" },
    mr: { label: "दूध पिणे", ask: "बाळ नीट दूध पितंय का?" },
  },
  activity: {
    hi: { label: "चुस्ती", ask: "बच्चा चुस्त है? हाँ या नहीं।" },
    en: { label: "Activity", ask: "Is the baby active? Yes or no." },
    ur: { label: "چستی", ask: "بچہ چست ہے؟ ہاں یا نہیں۔" },
    bn: { label: "সক্রিয়তা", ask: "বাচ্চা সক্রিয়? হ্যাঁ বা না।" },
    mr: { label: "चपळता", ask: "बाळ चपळ आहे का? हो किंवा नाही." },
  },
  cord: {
    hi: { label: "नाल", ask: "नाल सूखी और साफ़ है? हाँ या नहीं।" },
    en: { label: "Cord", ask: "Is the cord dry and clean? Yes or no." },
    ur: { label: "نال", ask: "نال سوکھی اور صاف ہے؟ ہاں یا نہیں۔" },
    bn: { label: "নাড়ি", ask: "নাড়ি শুকনো আর পরিষ্কার? হ্যাঁ বা না।" },
    mr: { label: "नाळ", ask: "नाळ कोरडी आणि स्वच्छ आहे का? हो किंवा नाही." },
  },
  skin: {
    hi: { label: "त्वचा", ask: "हथेली या तलवे पीले हैं?" },
    en: { label: "Skin", ask: "Are the palms or soles yellow?" },
    ur: { label: "جلد", ask: "ہتھیلی یا تلوے پیلے ہیں؟" },
    bn: { label: "ত্বক", ask: "হাতের তালু বা পায়ের তলা হলুদ?" },
    mr: { label: "त्वचा", ask: "तळहात किंवा तळवे पिवळे आहेत का?" },
  },
  convulsions: {
    hi: { label: "झटके", ask: "कोई झटके आए?" },
    en: { label: "Convulsions", ask: "Any convulsions?" },
    ur: { label: "جھٹکے", ask: "کوئی جھٹکے آئے؟" },
    bn: { label: "খিঁচুনি", ask: "কোনো খিঁচুনি হয়েছে?" },
    mr: { label: "झटके", ask: "काही झटके आले का?" },
  },
  chestIndrawing: {
    hi: { label: "पसली चलना", ask: "साँस लेते वक़्त पसली अंदर धँसती है?" },
    en: { label: "Chest indrawing", ask: "Does the chest pull in when breathing?" },
    ur: { label: "پسلی چلنا", ask: "سانس لیتے وقت پسلی اندر دھنستی ہے؟" },
    bn: { label: "বুক বসে যাওয়া", ask: "শ্বাস নেওয়ার সময় বুকের খাঁচা বসে যায়?" },
    mr: { label: "छाती आत ओढणे", ask: "श्वास घेताना छाती आत ओढली जाते का?" },
  },
  weightG: {
    hi: { label: "वज़न", ask: "वज़न कितना आया?" },
    en: { label: "Weight", ask: "What was the weight?" },
    ur: { label: "وزن", ask: "وزن کتنا آیا؟" },
    bn: { label: "ওজন", ask: "ওজন কত হল?" },
    mr: { label: "वजन", ask: "वजन किती आले?" },
  },
  motherFever: {
    hi: { label: "माँ को बुखार", ask: "माँ को बुखार है?" },
    en: { label: "Mother’s fever", ask: "Does the mother have a fever?" },
    ur: { label: "ماں کو بخار", ask: "ماں کو بخار ہے؟" },
    bn: { label: "মায়ের জ্বর", ask: "মায়ের জ্বর আছে?" },
    mr: { label: "आईला ताप", ask: "आईला ताप आहे का?" },
  },
  motherBleeding: {
    hi: { label: "माँ का खून", ask: "माँ को खून ज़्यादा आ रहा है?" },
    en: { label: "Mother’s bleeding", ask: "Is the mother bleeding heavily?" },
    ur: { label: "ماں کا خون", ask: "ماں کو خون زیادہ آ رہا ہے؟" },
    bn: { label: "মায়ের রক্তপাত", ask: "মায়ের বেশি রক্তপাত হচ্ছে?" },
    mr: { label: "आईचा रक्तस्राव", ask: "आईला जास्त रक्तस्राव होतोय का?" },
  },
  motherDischarge: {
    hi: { label: "माँ को बदबू", ask: "बदबू वाला पानी आ रहा है?" },
    en: { label: "Mother’s discharge", ask: "Is there foul-smelling discharge?" },
    ur: { label: "ماں کو بدبو", ask: "بدبو والا پانی آ رہا ہے؟" },
    bn: { label: "মায়ের স্রাব", ask: "দুর্গন্ধযুক্ত স্রাব হচ্ছে?" },
    mr: { label: "आईचा स्राव", ask: "दुर्गंधीयुक्त स्राव येतोय का?" },
  },
  motherBreast: {
    hi: { label: "माँ के स्तन", ask: "स्तन में दर्द या सूजन है?" },
    en: { label: "Mother’s breasts", ask: "Any breast pain or swelling?" },
    ur: { label: "ماں کے پستان", ask: "پستان میں درد یا سوجن ہے؟" },
    bn: { label: "মায়ের স্তন", ask: "স্তনে ব্যথা বা ফোলা আছে?" },
    mr: { label: "आईचे स्तन", ask: "स्तनात दुखणे किंवा सूज आहे का?" },
  },
};

/** Words for each enum value. */
export const VALUE_TEXT: Record<string, Record<Lang, string>> = {
  good: { hi: "ठीक से", en: "good", ur: "ٹھیک سے", bn: "ঠিকমতো", mr: "नीट" },
  poor: { hi: "कम", en: "poor", ur: "کم", bn: "কম", mr: "कमी" },
  none: { hi: "बिल्कुल नहीं", en: "not feeding", ur: "بالکل نہیں", bn: "একদম না", mr: "अजिबात नाही" },
  active: { hi: "चुस्त", en: "active", ur: "چست", bn: "সক্রিয়", mr: "चपळ" },
  lethargic: { hi: "सुस्त", en: "lethargic", ur: "سست", bn: "নিস্তেজ", mr: "सुस्त" },
  dry: { hi: "सूखी", en: "dry", ur: "سوکھی", bn: "শুকনো", mr: "कोरडी" },
  red: { hi: "लाल", en: "red", ur: "لال", bn: "লাল", mr: "लाल" },
  pus: { hi: "मवाद", en: "pus", ur: "پیپ", bn: "পুঁজ", mr: "पू" },
  normal: { hi: "ठीक", en: "normal", ur: "ٹھیک", bn: "স্বাভাবিক", mr: "ठीक" },
  jaundice: { hi: "पीली", en: "yellow", ur: "پیلی", bn: "হলুদ", mr: "पिवळी" },
  pustules: { hi: "दाने", en: "pustules", ur: "دانے", bn: "ফুসকুড়ি", mr: "पुरळ" },
  heavy: { hi: "ज़्यादा", en: "heavy", ur: "زیادہ", bn: "বেশি", mr: "जास्त" },
  foul: { hi: "बदबू", en: "foul smell", ur: "بدبو", bn: "দুর্গন্ধ", mr: "दुर्गंधी" },
  problem: { hi: "तकलीफ़", en: "problem", ur: "تکلیف", bn: "সমস্যা", mr: "त्रास" },
};

const UNITS: Record<Lang, { deg: string; again: string; perMin: (n: number) => string; grams: string; notHeard: string; stop: string }> = {
  hi: { deg: "डिग्री", again: "फिर से", perMin: (n) => `${n}, एक मिनट में`, grams: "ग्राम", notHeard: "नहीं सुना", stop: "।" },
  en: { deg: "degrees", again: "Again", perMin: (n) => `${n} per minute`, grams: "grams", notHeard: "not heard", stop: "." },
  ur: { deg: "ڈگری", again: "پھر سے", perMin: (n) => `${n}، ایک منٹ میں`, grams: "گرام", notHeard: "نہیں سنا", stop: "۔" },
  bn: { deg: "ডিগ্রি", again: "আবার", perMin: (n) => `মিনিটে ${n} বার`, grams: "গ্রাম", notHeard: "শোনা যায়নি", stop: "।" },
  mr: { deg: "डिग्री", again: "पुन्हा", perMin: (n) => `एका मिनिटात ${n}`, grams: "ग्रॅम", notHeard: "ऐकले नाही", stop: "." },
};
export const units = (lang: Lang) => UNITS[lang];

/** Danger-sign names. */
export const SIGN_TEXT: Record<string, Record<Lang, string>> = {
  "fast-breathing": { hi: "तेज़ साँस", en: "fast breathing", ur: "تیز سانس", bn: "দ্রুত শ্বাস", mr: "जलद श्वास" },
  fever: { hi: "बुखार", en: "fever", ur: "بخار", bn: "জ্বর", mr: "ताप" },
  hypothermia: { hi: "ठंडा शरीर", en: "too cold", ur: "ٹھنڈا جسم", bn: "শরীর ঠান্ডা", mr: "शरीर थंड" },
  feeding: { hi: "दूध कम या नहीं", en: "poor feeding", ur: "دودھ کم یا نہیں", bn: "দুধ কম বা না খাওয়া", mr: "दूध कमी किंवा नाही" },
  lethargy: { hi: "सुस्ती", en: "lethargy", ur: "سستی", bn: "নিস্তেজ ভাব", mr: "सुस्ती" },
  convulsions: { hi: "झटके", en: "convulsions", ur: "جھٹکے", bn: "খিঁচুনি", mr: "झटके" },
  "chest-indrawing": { hi: "पसली चलना", en: "chest indrawing", ur: "پسلی چلنا", bn: "বুক বসে যাওয়া", mr: "छाती आत ओढणे" },
  cord: { hi: "नाल में संक्रमण", en: "cord infection", ur: "نال میں انفیکشن", bn: "নাড়িতে সংক্রমণ", mr: "नाळेला संसर्ग" },
  jaundice: { hi: "पीलिया", en: "jaundice", ur: "یرقان", bn: "জন্ডিস", mr: "कावीळ" },
  pustules: { hi: "फुंसियाँ", en: "skin pustules", ur: "پھنسیاں", bn: "ফুসকুড়ি", mr: "पुरळ" },
  "low-weight": { hi: "बहुत कम वज़न", en: "very low weight", ur: "بہت کم وزن", bn: "খুব কম ওজন", mr: "खूप कमी वजन" },
  "mother-bleeding": { hi: "ज़्यादा खून", en: "heavy bleeding", ur: "زیادہ خون", bn: "বেশি রক্তপাত", mr: "जास्त रक्तस्राव" },
  "mother-fever": { hi: "माँ को बुखार", en: "mother’s fever", ur: "ماں کو بخار", bn: "মায়ের জ্বর", mr: "आईला ताप" },
  "mother-discharge": { hi: "बदबूदार स्राव", en: "foul discharge", ur: "بدبودار پانی", bn: "দুর্গন্ধযুক্ত স্রাব", mr: "दुर्गंधीयुक्त स्राव" },
  "mother-breast": { hi: "स्तन में तकलीफ़", en: "breast problem", ur: "پستان میں تکلیف", bn: "স্তনে সমস্যা", mr: "स्तनाचा त्रास" },
};

/** Sample replies for the one-tap demo, per language. Numbers as digits so rules can read them too. */
export const DEMO_SCRIPTS: Record<Lang, string[]> = {
  hi: [
    "सुनीता के बच्चे का तीसरा विज़िट",
    "हाँ",
    "तापमान सैंतीस पॉइंट दो है। साँस चौंसठ एक मिनट में। बच्चा दूध ठीक से नहीं पी रहा, थोड़ा सुस्त है। नाल सूखी है। माँ को बुखार नहीं है, खून ज़्यादा नहीं आ रहा।",
    "नहीं, तापमान सैंतीस पॉइंट आठ",
    "हाँ",
  ],
  en: [
    "Sunita’s baby, third visit",
    "yes",
    "Temperature 37.2. Breathing 64 per minute. The baby is not feeding well and is a bit lethargic. The cord is dry. The mother has no fever and no heavy bleeding.",
    "no, temperature 37.8",
    "yes",
  ],
  ur: [
    "سنیتا کے بچے کا تیسرا وزٹ",
    "ہاں",
    "درجۂ حرارت 37.2 ہے۔ سانس 64 ایک منٹ میں۔ بچہ دودھ ٹھیک سے نہیں پی رہا، تھوڑا سست ہے۔ نال سوکھی ہے۔ ماں کو بخار نہیں ہے، خون زیادہ نہیں آ رہا۔",
    "نہیں، درجۂ حرارت 37.8",
    "ہاں",
  ],
  bn: [
    "সুনীতার বাচ্চার তৃতীয় ভিজিট",
    "হ্যাঁ",
    "তাপমাত্রা 37.2। শ্বাস মিনিটে 64 বার। বাচ্চা ঠিকমতো দুধ খাচ্ছে না, একটু নিস্তেজ। নাড়ি শুকনো। মায়ের জ্বর নেই, বেশি রক্তপাত নেই।",
    "না, তাপমাত্রা 37.8",
    "হ্যাঁ",
  ],
  mr: [
    "सुनीताच्या बाळाची तिसरी भेट",
    "हो",
    "तापमान 37.2 आहे. श्वास एका मिनिटात 64. बाळ नीट दूध पीत नाही, थोडं सुस्त आहे. नाळ कोरडी आहे. आईला ताप नाही, जास्त रक्तस्राव नाही.",
    "नाही, तापमान 37.8",
    "हो",
  ],
};

/** Spoken morning briefing for the Today screen. */
export function briefing(due: number, overdue: number, ready: number, rs: number, lang: Lang) {
  return {
    hi: `नमस्ते। आज ${due} विज़िट करने हैं${overdue ? `, जिनमें ${overdue} छूट चुके हैं, उन्हें पहले कीजिए` : ""}। ${ready} बच्चों के ${rs} रुपये के क्लेम तैयार हैं।`,
    en: `Good morning. You have ${due} visits today${overdue ? `, ${overdue} of them overdue, so do those first` : ""}. Claims worth ${rs} rupees are ready for ${ready} babies.`,
    ur: `السلام علیکم۔ آج ${due} وزٹ کرنے ہیں${overdue ? `، جن میں ${overdue} چھوٹ چکے ہیں، انہیں پہلے کیجیے` : ""}۔ ${ready} بچوں کے ${rs} روپے کے کلیم تیار ہیں۔`,
    bn: `নমস্কার। আজ ${due}টি ভিজিট আছে${overdue ? `, তার মধ্যে ${overdue}টি বাদ পড়েছে, সেগুলো আগে করুন` : ""}। ${ready}টি বাচ্চার ${rs} টাকার ক্লেম তৈরি।`,
    mr: `नमस्कार. आज ${due} भेटी करायच्या आहेत${overdue ? `, त्यापैकी ${overdue} चुकल्या आहेत, त्या आधी करा` : ""}. ${ready} बाळांचे ${rs} रुपयांचे क्लेम तयार आहेत.`,
  }[lang];
}

/** Text shared with the ANM on WhatsApp after a visit. */
export function anmSummary(o: { baby: string; place: string; refer: boolean; signs: string; findings: string; time: string }, lang: Lang) {
  const head = {
    hi: o.refer ? "🔴 रेफ़रल · पहले 42 दिन" : "🟢 विज़िट पूरा · पहले 42 दिन",
    en: o.refer ? "🔴 Referral · Pehle 42 Din" : "🟢 Visit done · Pehle 42 Din",
    ur: o.refer ? "🔴 ریفرل · پہلے 42 دن" : "🟢 وزٹ مکمل · پہلے 42 دن",
    bn: o.refer ? "🔴 রেফারেল · প্রথম 42 দিন" : "🟢 ভিজিট সম্পূর্ণ · প্রথম 42 দিন",
    mr: o.refer ? "🔴 रेफरल · पहिले 42 दिवस" : "🟢 भेट पूर्ण · पहिले 42 दिवस",
  }[lang];
  const signLabel = { hi: "ख़तरे के लक्षण", en: "Danger signs", ur: "خطرے کی علامات", bn: "বিপদের লক্ষণ", mr: "धोक्याची लक्षणे" }[lang];
  const rule = { hi: "नियम: HBNC दिशानिर्देश, MoHFW (2011, संशोधित 2014)", en: "Rule: HBNC guidelines, MoHFW (2011, rev. 2014)", ur: "قاعدہ: HBNC رہنما اصول، MoHFW (2011، ترمیم 2014)", bn: "নিয়ম: HBNC নির্দেশিকা, MoHFW (2011, সংশোধিত 2014)", mr: "नियम: HBNC मार्गदर्शक तत्त्वे, MoHFW (2011, सुधारित 2014)" }[lang];
  return [head, `${o.baby} · ${o.place}`, o.refer ? `${signLabel}: ${o.signs}` : "", o.findings, rule, o.time, "(sample data · prototype)"].filter(Boolean).join("\n");
}
