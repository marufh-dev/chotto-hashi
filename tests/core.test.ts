import { test } from "node:test";
import assert from "node:assert/strict";
import { TEMPLATES, validateGiftInput, suggestionsFor } from "../packages/core/src/index";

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
