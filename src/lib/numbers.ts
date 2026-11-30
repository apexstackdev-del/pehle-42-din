// Reads numbers the way an ASHA worker says them: digits, Hinglish words,
// Devanagari digits and words, and "point" decimals.
// "saintees point aath" -> 37.8, "chausath" -> 64, "सैंतीस दशमलव आठ" -> 37.8

const ROMAN: Record<string, number> = {
  shunya: 0, sunya: 0, zero: 0,
  ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5, panch: 5, pach: 5,
  chhe: 6, chhah: 6, che: 6, cheh: 6, chah: 6, saat: 7, sat: 7, aath: 8, ath: 8, aat: 8, nau: 9, das: 10,
  gyarah: 11, gyara: 11, barah: 12, bara: 12, terah: 13, tera: 13, chaudah: 14, chauda: 14,
  pandrah: 15, pandra: 15, solah: 16, sola: 16, satrah: 17, satra: 17, atharah: 18, athara: 18,
  unnis: 19, unees: 19, bees: 20, bis: 20, ikkis: 21, ikkees: 21, bais: 22, baees: 22, teis: 23, tees23: 23,
  chaubis: 24, chaubees: 24, pachchis: 25, pachis: 25, pachees: 25, chhabbis: 26, chhabbees: 26,
  sattais: 27, sattaees: 27, atthais: 28, athais: 28, untis: 29, untees: 29,
  tees: 30, tis: 30, ikatis: 31, iktees: 31, ikattees: 31, battis: 32, battees: 32, taintis: 33, taintees: 33, tetis: 33,
  chautis: 34, chauntees: 34, chontis: 34, paintis: 35, paintees: 35, pentis: 35,
  chhattis: 36, chhattees: 36, chattis: 36, chhatis: 36, saintis: 37, saintees: 37, sentis: 37, saintees37: 37,
  adtis: 38, adtees: 38, artis: 38, artees: 38, ardtees: 38, adhtees: 38, untalis: 39, untaalees: 39, untalees: 39,
  chalis: 40, chaalees: 40, chalees: 40, iktalis: 41, iktaalees: 41, bayalis: 42, bayaalees: 42,
  taintalis: 43, taintaalees: 43, chavalis: 44, chavaalees: 44, paintalis: 45, paintaalees: 45,
  chhiyalis: 46, chhiyaalees: 46, saintalis: 47, saintaalees: 47, adtalis: 48, adtaalees: 48, unchas: 49, unchaas: 49,
  pachas: 50, pachaas: 50, ikyavan: 51, ikyaavan: 51, bavan: 52, baavan: 52, tirpan: 53, tirepan: 53,
  chauvan: 54, chauvvan: 54, pachpan: 55, chhappan: 56, sattavan: 57, sattaavan: 57, atthavan: 58, atthaavan: 58, athavan: 58,
  unsath: 59, unsaath: 59, saath: 60, sath: 60, iksath: 61, iksaath: 61, basath: 62, baasath: 62, tirsath: 63, tiresath: 63,
  chausath: 64, chaunsath: 64, chosath: 64, chausat: 64, painsath: 65, pensath: 65, chhiyasath: 66, chhiyaasath: 66,
  sadsath: 67, sarsath: 67, adsath: 68, arsath: 68, unhattar: 69, sattar: 70, ikhattar: 71, bahattar: 72,
  tihattar: 73, chauhattar: 74, pachhattar: 75, chhihattar: 76, satattar: 77, sathattar: 77, athhattar: 78, athattar: 78,
  unyasi: 79, unasi: 79, assi: 80, ikyasi: 81, bayasi: 82, tirasi: 83, chaurasi: 84, pachasi: 85, chhiyasi: 86,
  satasi: 87, athasi: 88, navasi: 89, nabbe: 90, nabbey: 90, ikyanve: 91, banve: 92, tiranve: 93, chauranve: 94,
  pachanve: 95, chhiyanve: 96, sattanve: 97, atthanve: 98, ninyanve: 99, sau: 100,
  // English
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
};

const DEVA: Record<string, number> = {
  शून्य: 0, एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, छह: 6, छः: 6, सात: 7, आठ: 8, नौ: 9, दस: 10,
  तीस: 30, पैंतीस: 35, छत्तीस: 36, सैंतीस: 37, अड़तीस: 38, अडतीस: 38, उनतालीस: 39, चालीस: 40, इकतालीस: 41,
  पचास: 50, पचपन: 55, साठ: 60, इकसठ: 61, बासठ: 62, तिरसठ: 63, चौंसठ: 64, चौसठ: 64, पैंसठ: 65, छियासठ: 66,
  सड़सठ: 67, अड़सठ: 68, सत्तर: 70, अस्सी: 80, नब्बे: 90, सौ: 100,
};

const DEVA_DIGITS: Record<string, string> = { "०": "0", "१": "1", "२": "2", "३": "3", "४": "4", "५": "5", "६": "6", "७": "7", "८": "8", "९": "9" };

/** Collapse spelling variation: doubled letters, long vowels, w/v. */
export function norm(word: string): string {
  return word
    .toLowerCase()
    .replace(/w/g, "v")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/aa/g, "a")
    .replace(/(.)\1+/g, "$1")
    .replace(/[^a-z]/g, "");
}

const NORM_TABLE: Record<string, number> = (() => {
  const t: Record<string, number> = {};
  for (const [k, v] of Object.entries(ROMAN)) {
    const n = norm(k.replace(/\d+$/, ""));
    if (!(n in t)) t[n] = v;
  }
  return t;
})();

export function wordValue(token: string): number | null {
  if (token in DEVA) return DEVA[token];
  const n = norm(token);
  if (!n) return null;
  return n in NORM_TABLE ? NORM_TABLE[n] : null;
}

/** Replace Devanagari digits with ASCII digits. */
export function asciiDigits(text: string): string {
  return text
    .replace(/[०-९]/g, (d) => DEVA_DIGITS[d] ?? d)
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)) // Bengali
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)) // Urdu (Extended Arabic-Indic)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)) // Arabic-Indic
    .replace(/٫/g, ".");
}

const EN_TENS = new Set(["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]);
const EN_UNITS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };

const POINT = new Set(["point", "pt", "dashamlav", "दशमलव", "प्वाइंट", "पॉइंट", "दशांश", "দশমিক", "পয়েন্ট", "پوائنٹ", "اعشاریہ"]);

/**
 * Turn every spoken number in the text into digits, keeping the rest.
 * "taapmaan saintees point aath" -> "taapmaan 37.8"
 */
export function digitize(text: string): string {
  const src = asciiDigits(text).replace(/(\d),(\d{3})/g, "$1$2");
  const tokens = src.split(/(\s+|[,;!?।،۔]+)/);
  const out: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    const tok = tokens[i];
    const v = /^\s+$/.test(tok) ? null : wordValue(tok);
    if (v === null) {
      out.push(tok);
      i++;
      continue;
    }
    // compound English tens: "sixty four"
    let value = v;
    let j = i + 1;
    const nextIdx = () => {
      let k = j;
      while (k < tokens.length && /^\s+$/.test(tokens[k])) k++;
      return k;
    };
    let k = nextIdx();
    if (EN_TENS.has(tok.toLowerCase()) && k < tokens.length) {
      const u = EN_UNITS[tokens[k].toLowerCase()];
      if (u) {
        value += u;
        j = k + 1;
        k = nextIdx();
      }
    }
    // decimals: "point aath", "point do"
    let decimals = "";
    if (k < tokens.length && POINT.has(tokens[k].toLowerCase())) {
      let m = k + 1;
      let last = -1;
      while (m < tokens.length) {
        while (m < tokens.length && /^\s+$/.test(tokens[m])) m++;
        if (m >= tokens.length) break;
        const t = tokens[m];
        const d = /^\d$/.test(t) ? Number(t) : wordValue(t);
        if (d === null || d > 9) break;
        decimals += String(d);
        last = m;
        m++;
      }
      if (decimals) j = last + 1;
    }
    out.push(decimals ? `${value}.${decimals}` : String(value));
    i = j;
  }
  return out
    .join("")
    // "37 point 8" (digits around a spoken point)
    .replace(/(\d+)\s*(?:point|pt|dashamlav|दशमलव|पॉइंट|प्वाइंट|दशांश|দশমিক|পয়েন্ট|پوائنٹ|اعشاریہ)\s*(\d+)/gi, "$1.$2");
}

/** All numbers in the text, after digitizing words. */
export function numbersIn(text: string): number[] {
  return (digitize(text).match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
}
