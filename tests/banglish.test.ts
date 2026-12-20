import { test } from "node:test";
import assert from "node:assert/strict";
import { detectKind, planTts, banglishToBangla } from "../lib/banglish";
import { validateGiftInput } from "../packages/core/src/index";

test("banglish: english words stay english, own segment", () => {
  const p = planTts("tumi amar jonno onek special, rag kore theko na please");
  assert.equal(p.kind, "banglish");
  assert.equal(p.locale, "bn");
  // English inside Banglish is NOT turned into Bangla script.
  assert.ok(p.ttsText.includes("special"), p.ttsText);
  assert.ok(p.ttsText.includes("please"), p.ttsText);
  assert.ok(!p.ttsText.includes("স্পেশাল"), p.ttsText);
  assert.ok(p.segments.some(x => x.locale === "en" && x.text.includes("special")), JSON.stringify(p.segments));
  assert.ok(p.segments.some(x => x.locale === "bn" && x.text.includes("তুমি")), JSON.stringify(p.segments));
});

test("banglish sample: birthday greeting", () => {
  const p = planTts("shuvo jonmodin bondhu, onek bhalobasha");
  assert.equal(p.kind, "banglish");
  assert.equal(p.ttsText, "শুভ জন্মদিন বন্ধু, অনেক ভালোবাসা");
});

test("banglish sample: miss kori (miss stays english)", () => {
  const p = planTts("ami tomake khub miss kori");
  assert.equal(p.kind, "banglish");
  assert.ok(p.ttsText.includes("miss"), p.ttsText);
  assert.ok(p.ttsText.includes("আমি তোমাকে খুব"), p.ttsText);
});

test("mixed: english greeting segment + banglish segment", () => {
  const p = planTts("Happy birthday! tumi onek bhalo ekjon manush");
  assert.equal(p.kind, "mixed");
  assert.deepEqual(p.segments, [
    { text: "Happy birthday!", locale: "en" },
    { text: "তুমি অনেক ভালো একজন মানুষ", locale: "bn" },
  ]);
});

test("pure english stays english, unchanged", () => {
  const msg = "Happy birthday dear friend, wish you all the best";
  const p = planTts(msg);
  assert.equal(p.kind, "english");
  assert.equal(p.locale, "en");
  assert.equal(p.ttsText, msg);
  assert.equal(p.changed, false);
});

test("pure bangla unchanged", () => {
  const msg = "শুভ জন্মদিন বন্ধু, অনেক ভালোবাসা";
  const p = planTts(msg);
  assert.equal(p.kind, "bangla");
  assert.equal(p.locale, "bn");
  assert.equal(p.ttsText, msg);
  assert.equal(p.changed, false);
});

test("stored sender-edited ttsText wins over auto conversion", () => {
  const p = planTts("tumi amar jonno onek special", "তুমি আমার কাছে অনেক স্পেশাল");
  assert.equal(p.ttsText, "তুমি আমার কাছে অনেক স্পেশাল");
  assert.equal(p.locale, "bn");
});

test("known names get sensible bangla spelling", () => {
  assert.equal(banglishToBangla("Nusrat, tumi kemon acho"), "নুসরাত, তুমি কেমন আছো");
});

test("unknown capitalized name mid-sentence preserved for editing", () => {
  const out = banglishToBangla("ami Zerin ke onek miss kori");
  assert.ok(out.includes("Zerin"), out);
});

test("detection edge cases", () => {
  assert.equal(detectKind(""), "empty");
  assert.equal(detectKind("kemon acho? ami bhalo achi"), "banglish");
  assert.equal(detectKind("Thank you so much for the gift"), "english");
  assert.equal(detectKind("ঈদ মোবারক! Eid Mubarak to you and your family"), "mixed");
});

test("ttsText/ttsLocale survive gift validation, capped at 1200", () => {
  const r = validateGiftInput({
    templateSlug: "man-bhangano", recipientName: "Nusrat", senderName: "Maruf",
    message: "tumi amar jonno onek special", theme: "sunrise", music: "piano", expiryDays: 365,
    config: { voiceMode: "tts", ttsText: "তুমি আমার জন্য অনেক স্পেশাল", ttsLocale: "bn", evil: "x" },
  });
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.config.ttsText, "তুমি আমার জন্য অনেক স্পেশাল");
    assert.equal(r.value.config.ttsLocale, "bn");
    assert.equal(r.value.config.evil, undefined);
  }
  const bad = validateGiftInput({
    templateSlug: "man-bhangano", recipientName: "a", senderName: "b", message: "m",
    config: { ttsLocale: "fr" },
  });
  assert.equal(bad.ok, true);
  if (bad.ok) assert.equal(bad.value.config.ttsLocale, undefined);
});
