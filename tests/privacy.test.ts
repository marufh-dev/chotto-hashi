import { test } from "node:test";
import assert from "node:assert/strict";
import { maskEmail, maskName } from "../lib/privacy";
import { EN_PAGES } from "../lib/en-pages";
import { DEFAULT_SETTINGS } from "../lib/settings";

test("maskEmail keeps only first two chars + domain", () => {
  assert.equal(maskEmail("dummy.tester.2026@example.com"), "du***@example.com");
  assert.equal(maskEmail(""), "");
  assert.equal(maskEmail(null), "");
  assert.equal(maskEmail("not-an-email"), "***");
});

test("maskName keeps initials only", () => {
  assert.equal(maskName("Dummy Tester"), "D*** T***");
  assert.equal(maskName(""), "");
  assert.ok(!maskName("Secret Person").includes("Secret"));
});

test("privacy copy explains admin can/cannot see + report exception (BN+EN)", () => {
  const bn = DEFAULT_SETTINGS.pages.privacyBody;
  assert.ok(bn.includes("অ্যাডমিন যা দেখতে পারে"));
  assert.ok(bn.includes("অ্যাডমিন যা দেখতে পারে না"));
  assert.ok(bn.includes("রিপোর্ট"));
  const en = EN_PAGES.privacyBody.join(" ");
  assert.ok(en.includes("What the admin can see"));
  assert.ok(en.includes("What the admin cannot see"));
  assert.ok(en.includes("reports a gift"));
  assert.ok(DEFAULT_SETTINGS.pages.faqItems.some(i => i.q.includes("অ্যাডমিন")));
  assert.ok(EN_PAGES.faqItems.some(i => i.q.includes("admin read")));
});

test("footer developer link is the portfolio, contact default not .example", () => {
  assert.equal(DEFAULT_SETTINGS.footer.developerUrl, "https://marufh-dev.vercel.app");
  assert.equal(DEFAULT_SETTINGS.footerEn.developerUrl, "https://marufh-dev.vercel.app");
  assert.ok(!DEFAULT_SETTINGS.contactEmail.endsWith(".example"));
});
