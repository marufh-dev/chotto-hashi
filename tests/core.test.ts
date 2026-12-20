import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATES, TEMPLATE_FIELDS, defaultConfig, parseList, parsePairs, validateGiftInput, suggestionsFor } from "../packages/core/src/index";

test("16 templates, unique slugs", () => {
  assert.equal(TEMPLATES.length, 16);
  assert.equal(new Set(TEMPLATES.map(t => t.slug)).size, 16);
});
test("valid gift passes, unknown fields stripped", () => {
  const r = validateGiftInput({ templateSlug: "man-bhangano", recipientName: "পাখি", senderName: "আমি",
    message: "মাফ করো", theme: "sunrise", music: "piano", expiryDays: 365, isAdmin: true, config: { condition: "ফুচকা", evil: "x" } });
  assert.equal(r.ok, true);
  if (r.ok) { assert.equal((r.value as unknown as Record<string, unknown>).isAdmin, undefined); assert.equal(r.value.config.evil, undefined); }
});
test("invalid inputs rejected", () => {
  assert.equal(validateGiftInput({ templateSlug: "nope", recipientName: "a", senderName: "b", message: "c" }).ok, false);
  assert.equal(validateGiftInput({ templateSlug: "gift-box", recipientName: "", senderName: "b", message: "c" }).ok, false);
  assert.equal(validateGiftInput({ templateSlug: "gift-box", recipientName: "a", senderName: "b", message: "c", photoDataUrl: "data:text/html;base64,PHNjcmlwdD4=" }).ok, false);
  assert.equal(validateGiftInput({ templateSlug: "gift-box", recipientName: "a", senderName: "b", message: "c", creatorEmail: "not-an-email" }).ok, false);
  assert.equal(validateGiftInput(null).ok, false);
});
test("suggestions exist bn/en", () => {
  assert.ok(suggestionsFor("sorry", "bn").length > 0);
  assert.ok(suggestionsFor("birthday", "en").length > 0);
});
test("every template has distinct builder fields with defaults", () => {
  for (const t of TEMPLATES) {
    const fields = TEMPLATE_FIELDS[t.slug];
    assert.ok(fields?.length >= 1, t.slug);
    assert.deepEqual(fields.map(f => f.key), t.fields, t.slug);
    const cfg = defaultConfig(t.slug, "bn");
    for (const f of fields) if (f.kind !== "datetime") assert.ok(cfg[f.key], `${t.slug}.${f.key}`);
    const r = validateGiftInput({ templateSlug: t.slug, recipientName: "Nusrat", senderName: "Maruf",
      message: "hello", config: { ...cfg, voiceMode: "tts" } });
    assert.equal(r.ok, true, t.slug);
    if (r.ok) for (const f of fields) if (cfg[f.key]) assert.equal(r.value.config[f.key], cfg[f.key], `${t.slug}.${f.key} survives`);
  }
});
test("list/pair parsing is defensive for old gifts", () => {
  assert.deepEqual(parseList("a\n\n b \n", ["x"]), ["a", "b"]);
  assert.deepEqual(parseList(undefined, ["x"]), ["x"]);
  assert.deepEqual(parsePairs("Tea :: evening\nPlain"), [{ title: "Tea", note: "evening" }, { title: "Plain", note: "" }]);
  assert.deepEqual(parsePairs(undefined, [["a", "b"]]), [{ title: "a", note: "b" }]);
});
test("invalid select config stripped, valid kept", () => {
  const bad = validateGiftInput({ templateSlug: "eid-salami", recipientName: "a", senderName: "b", message: "c",
    config: { amount: "500", salamiFrom: "hacker" } });
  assert.equal(bad.ok, true);
  if (bad.ok) { assert.equal(bad.value.config.amount, "500"); assert.equal(bad.value.config.salamiFrom, undefined); }
});

import { validateGiftInput as vgi } from "../packages/core/src/index";
test("unlock: bare datetime-local treated as Asia/Dhaka, normalized to UTC ISO", () => {
  const r = vgi({ templateSlug: "birthday-countdown", locale: "bn", senderName: "A", recipientName: "B",
    message: "hi", unlockAt: "2026-12-25T00:00", config: {} });
  assert.ok(r.ok); if (r.ok) assert.equal(r.value.unlockAt, "2026-12-24T18:00:00.000Z");
});
test("unlock: offset ISO kept as same instant; theme forced to default", () => {
  const r = vgi({ templateSlug: "man-bhangano", locale: "bn", senderName: "A", recipientName: "B",
    message: "hi", theme: "berry", unlockAt: "2026-12-25T00:00:00+06:00", config: {} });
  assert.ok(r.ok); if (r.ok) { assert.equal(r.value.unlockAt, "2026-12-24T18:00:00.000Z"); assert.equal(r.value.theme, "sunrise"); }
});
