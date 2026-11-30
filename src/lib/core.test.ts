import { describe, expect, it } from "vitest";
import { digitize, numbersIn } from "./numbers";
import { extractRules } from "./extract";
import { answerForField, nameMatches, parseIntent, spokenCount } from "./intents";
import { checkDangerSigns, referralSentence } from "./rules";
import { EMPTY_CARD, missingRequired, readBack, toCelsius } from "./card";
import { DEMO_NARRATIONS, buildSeed } from "./seed";
import { DEMO_SCRIPTS, type Lang } from "./lang";
import { findMother } from "./intents";
import { claimState, nextVisit, slots } from "./schedule";

describe("numbers", () => {
  it("reads Hinglish decimals", () => {
    expect(numbersIn("taapmaan saintees point aath")).toEqual([37.8]);
    expect(numbersIn("chhattees point do degree")).toEqual([36.2]);
  });
  it("reads breath counts in words", () => {
    expect(numbersIn("chausath")).toEqual([64]);
    expect(numbersIn("chaunsath saans")).toEqual([64]);
    expect(numbersIn("bayaalees")).toEqual([42]);
    expect(numbersIn("sixty four")).toEqual([64]);
  });
  it("reads Devanagari digits and words", () => {
    expect(numbersIn("तापमान ३७.८")).toEqual([37.8]);
    expect(numbersIn("सैंतीस दशमलव आठ")).toEqual([37.8]);
    expect(numbersIn("चौंसठ")).toEqual([64]);
  });
  it("keeps plain digits", () => {
    expect(numbersIn("temp 100.2 F")).toEqual([100.2]);
    expect(digitize("37 point 5")).toBe("37.5");
  });
  it("converts Fahrenheit", () => {
    expect(toCelsius(100.2)).toBe(37.9);
    expect(toCelsius(37.2)).toBe(37.2);
  });
});

describe("extraction", () => {
  it("reads the danger demo narration", () => {
    const c = extractRules(DEMO_NARRATIONS.danger);
    expect(c.tempC).toBe(37.8);
    expect(c.breaths).toBe(64);
    expect(c.feeding).toBe("poor");
    expect(c.activity).toBe("lethargic");
    expect(c.cord).toBe("dry");
    expect(c.motherFever).toBe(false);
    expect(c.motherBleeding).toBe("normal");
  });
  it("reads the all-clear demo narration", () => {
    const c = extractRules(DEMO_NARRATIONS.clear);
    expect(c.tempC).toBe(36.8);
    expect(c.breaths).toBe(42);
    expect(c.feeding).toBe("good");
    expect(c.activity).toBe("active");
    expect(c.skin).toBe("normal");
    expect(missingRequired(c)).toEqual([]);
  });
  it("reads Devanagari speech", () => {
    const c = extractRules("तापमान 36.9, सांस 48, दूध ठीक से पी रहा है, नाल सूखी है, माँ को बुखार नहीं");
    expect(c.tempC).toBe(36.9);
    expect(c.breaths).toBe(48);
    expect(c.feeding).toBe("good");
    expect(c.cord).toBe("dry");
    expect(c.motherFever).toBe(false);
  });
  it("detects heavy bleeding and Fahrenheit", () => {
    const c = extractRules("bachche ka temp 100.2 F hai. maa ko khoon bahut zyada aa raha hai");
    expect(c.tempC).toBe(37.9);
    expect(c.motherBleeding).toBe("heavy");
  });
  it("reads weight in kilo and convulsions", () => {
    const c = extractRules("wazan 1.7 kilo, jhatke aaye the");
    expect(c.weightG).toBe(1700);
    expect(c.convulsions).toBe(true);
  });
  it("does not read 'saath' meaning 'with' as a temperature", () => {
    const c = extractRules("maa ke saath baat ki");
    expect(c.tempC).toBeNull();
    expect(c.breaths).toBeNull();
  });
});

describe("intents", () => {
  it("confirms", () => {
    expect(parseIntent("haan").type).toBe("yes");
    expect(parseIntent("Haan ji, sahi hai.").type).toBe("yes");
    expect(parseIntent("हाँ").type).toBe("yes");
  });
  it("corrects one field", () => {
    const i = parseIntent("nahi, taapmaan 37.2");
    expect(i.type).toBe("correct");
    if (i.type === "correct") expect(i.update.tempC).toBe(37.2);
    const j = parseIntent("nahi saans bavan");
    if (j.type === "correct") expect(j.update.breaths).toBe(52);
  });
  it("handles pata nahi, dobara and the breath timer", () => {
    expect(parseIntent("pata nahi").type).toBe("unknown");
    expect(parseIntent("dobara boliye").type).toBe("repeat");
    expect(parseIntent("saans gino").type).toBe("breathTimer");
  });
  it("starts a visit by name and ordinal", () => {
    const i = parseIntent("Sunita ke bachche ka teesra visit");
    expect(i).toEqual({ type: "startVisit", name: "Sunita", ordinal: 3 });
    const j = parseIntent("सुनीता के बच्चे का तीसरा विज़िट");
    expect(j).toEqual({ type: "startVisit", name: "सुनीता", ordinal: 3 });
  });
  it("understands Devanagari replies from browser speech", () => {
    expect(parseIntent("हाँ").type).toBe("yes");
    expect(parseIntent("सांस गिनो").type).toBe("breathTimer");
    const c = parseIntent("नहीं, तापमान 37.8");
    expect(c.type).toBe("correct");
    if (c.type === "correct") expect(c.update.tempC).toBe(37.8);
  });
  it("matches names loosely", () => {
    expect(nameMatches("sunitaa", "Sunita Devi")).toBeGreaterThan(0.7);
    expect(nameMatches("pooja", "Sunita Devi")).toBe(0);
    expect(nameMatches("सुनीता", "Sunita Devi", "सुनीता देवी")).toBe(1);
    expect(nameMatches("सुनिता", "Sunita Devi", "सुनीता देवी")).toBe(1);
    expect(nameMatches("पूजा", "Sunita Devi", "सुनीता देवी")).toBe(0);
  });
  it("reads a spoken breath count", () => {
    expect(spokenCount("chausath")).toBe(64);
    expect(spokenCount("64 baar")).toBe(64);
    expect(spokenCount("pata nahi")).toBeNull();
  });
  it("answers a missing-field question", () => {
    expect(answerForField("motherFever", "nahi")).toEqual({ motherFever: false });
    expect(answerForField("motherFever", "haan bukhar hai")).toEqual({ motherFever: true });
    expect(answerForField("tempC", "saintees point do")).toEqual({ tempC: 37.2 });
    expect(answerForField("breaths", "chausath")).toEqual({ breaths: 64 });
    expect(answerForField("feeding", "haan")).toEqual({ feeding: "good" });
  });
});

describe("danger-sign rules", () => {
  it("flags fast breathing and fever at the thresholds", () => {
    const s = checkDangerSigns({ ...EMPTY_CARD, breaths: 60, tempC: 37.5 });
    expect(s.map((x) => x.id)).toEqual(["fast-breathing", "fever"]);
    expect(checkDangerSigns({ ...EMPTY_CARD, breaths: 59, tempC: 37.4 })).toEqual([]);
  });
  it("flags hypothermia below 35.5", () => {
    expect(checkDangerSigns({ ...EMPTY_CARD, tempC: 35.4 })[0].id).toBe("hypothermia");
    expect(checkDangerSigns({ ...EMPTY_CARD, tempC: 35.5 })).toEqual([]);
  });
  it("refers the demo danger visit", () => {
    const s = checkDangerSigns(extractRules(DEMO_NARRATIONS.danger));
    expect(s.map((x) => x.id).sort()).toEqual(["fast-breathing", "feeding", "fever", "lethargy"]);
    expect(referralSentence(s)).toMatch(/बच्चे को आज ही पीएचसी/);
    expect(referralSentence(s, "en")).toMatch(/Take the baby to the PHC today/);
    expect(referralSentence(s, "ur")).toMatch(/بچے کو آج ہی/);
  });
  it("mother signs refer the mother", () => {
    const s = checkDangerSigns({ ...EMPTY_CARD, motherBleeding: "heavy" });
    expect(referralSentence(s)).toMatch(/^ख़तरे का लक्षण: .*माँ को आज ही पीएचसी/);
    expect(referralSentence(s, "bn")).toMatch(/মাকে আজই/);
  });
  it("all clear says so", () => {
    expect(referralSentence([])).toMatch(/सब ठीक/);
    expect(referralSentence([], "mr")).toMatch(/सगळं ठीक/);
  });
});

describe("read-back", () => {
  it("says numbers twice", () => {
    expect(readBack("tempC", { ...EMPTY_CARD, tempC: 37.8 })).toBe("तापमान 37.8 डिग्री। फिर से: 37.8।");
    expect(readBack("tempC", { ...EMPTY_CARD, tempC: 37.8 }, "en")).toBe("Temperature 37.8 degrees. Again: 37.8.");
    expect(readBack("breaths", { ...EMPTY_CARD, breaths: 64 }, "bn")).toBe("শ্বাস মিনিটে 64 বার। আবার: 64।");
  });
});

describe("schedule and Rs 250", () => {
  const today = new Date("2026-11-30T10:00:00");
  const seed = buildSeed(today);
  it("Sunita's baby has the 3rd visit (day 7) due today", () => {
    const sunita = seed.find((n) => n.mother === "Sunita Devi")!;
    const v = nextVisit(sunita, today)!;
    expect(v.day).toBe(7);
    expect(v.index).toBe(3);
    expect(v.status).toBe("due");
  });
  it("claims: ready, paid, at risk", () => {
    expect(claimState(seed.find((n) => n.id === "nb-guddi")!, today)).toBe("ready");
    expect(claimState(seed.find((n) => n.id === "nb-savitri")!, today)).toBe("paid");
    expect(claimState(seed.find((n) => n.id === "nb-sarita")!, today)).toBe("at-risk");
  });
  it("home births have 7 visits", () => {
    expect(slots(seed.find((n) => n.id === "nb-rubina")!, today)).toHaveLength(7);
  });
});

describe("five languages", () => {
  const langs: Lang[] = ["hi", "en", "ur", "bn", "mr"];
  for (const l of langs) {
    it(`${l}: demo narration, correction and confirmation work with rules only`, () => {
      const [start, yes, narration, correction, yes2] = DEMO_SCRIPTS[l];
      const card = extractRules(narration);
      expect(card.tempC).toBe(37.2);
      expect(card.breaths).toBe(64);
      expect(card.feeding).toBe("poor");
      expect(card.activity).toBe("lethargic");
      expect(card.cord).toBe("dry");
      expect(card.motherFever).toBe(false);
      expect(card.motherBleeding).toBe("normal");
      expect(parseIntent(yes).type).toBe("yes");
      expect(parseIntent(yes2).type).toBe("yes");
      const c = parseIntent(correction);
      expect(c.type).toBe("correct");
      if (c.type === "correct") expect(c.update.tempC).toBe(37.8);
      const seed = buildSeed(new Date("2026-11-30T10:00:00"));
      expect(findMother(start, seed)?.mother).toBe("Sunita Devi");
    });
  }
  it("reads Bengali and Urdu digits", () => {
    expect(numbersIn("তাপমাত্রা ৩৭.৮")).toEqual([37.8]);
    expect(numbersIn("سانس ۶۴")).toEqual([64]);
  });
});
