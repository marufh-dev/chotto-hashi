import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_SETTINGS, tplDisplay, validateSettings } from "../lib/settings";
import { TEMPLATES } from "@chotto/core";

test("defaults keep current footer credit", () => {
  assert.equal(DEFAULT_SETTINGS.footer.builtWithText, "Built with passion by");
  assert.equal(DEFAULT_SETTINGS.footer.developerName, "Maruf H.");
  assert.equal(DEFAULT_SETTINGS.footer.developerUrl, "https://marufh-dev.vercel.app");
  assert.match(DEFAULT_SETTINGS.footer.copyrightText, /\{year\}/);
});

test("section patch merges without wiping other sections", () => {
  const r = validateSettings({ footer: { developerName: "Test Dev" } });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.value.footer.developerName, "Test Dev");
    assert.equal(r.value.footer.builtWithText, "Built with passion by");
    assert.equal(r.value.home.bn.kicker, DEFAULT_SETTINGS.home.bn.kicker);
  }
});

test("bad URL, color, email rejected", () => {
  assert.equal(validateSettings({ footer: { developerUrl: "javascript:alert(1)" } }).ok, false);
  assert.equal(validateSettings({ footer: { socialFacebook: "notaurl" } }).ok, false);
  assert.equal(validateSettings({ colors: { primary: "red" } }).ok, false);
  assert.equal(validateSettings({ contactEmail: "nope" }).ok, false);
});

test("template override applies with fallback", () => {
  const r = validateSettings({ templateOverrides: { "man-bhangano": { nameBn: "রাগ ভাঙানো" } } });
  assert.ok(r.ok);
  if (r.ok) {
    const tpl = TEMPLATES[0];
    assert.equal(tplDisplay(r.value, tpl, "bn").name, "রাগ ভাঙানো");
    assert.equal(tplDisplay(r.value, tpl, "bn").tagline, tpl.bn.tagline);
    assert.equal(tplDisplay(r.value, tpl, "en").name, tpl.en.name);
  }
});

test("faq items and home lists validated", () => {
  const r = validateSettings({
    pages: { faqItems: [{ q: "প্রশ্ন?", a: "উত্তর।" }] },
    home: { bn: { marqueeItems: ["এক", "দুই"] } },
  });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.value.pages.faqItems.length, 1);
    assert.deepEqual(r.value.home.bn.marqueeItems, ["এক", "দুই"]);
    assert.equal(r.value.home.en.kicker, DEFAULT_SETTINGS.home.en.kicker);
  }
});
