import type { Locale, TemplateDef } from "@chotto/core";
import type { Settings } from "./settings";

/** Display name/description for a template with admin overrides applied.
 *  Client-safe (no server imports) so Catalog can use it. */
export function tplDisplay(settings: Settings, tpl: TemplateDef, locale: Locale): { name: string; tagline: string } {
  const o = settings.templateOverrides[tpl.slug];
  if (!o) return { name: tpl[locale].name, tagline: tpl[locale].tagline };
  return locale === "bn"
    ? { name: o.nameBn || tpl.bn.name, tagline: o.descBn || tpl.bn.tagline }
    : { name: o.nameEn || tpl.en.name, tagline: o.descEn || tpl.en.tagline };
}
