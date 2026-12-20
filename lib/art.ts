// Illustration art hosted in public Supabase Storage bucket "art".
const BASE = "https://rvlrtvofpnnihfewjsqo.supabase.co/storage/v1/object/public/art";
export const ART = {
  hero: `${BASE}/hero.webp`,
  templates: {
    "man-bhangano": `${BASE}/man-bhangano.webp`,
    "birthday-countdown": `${BASE}/birthday-countdown.webp`,
    "best-person-award": `${BASE}/best-person-award.webp`,
    "open-when-letter": `${BASE}/open-when-letter.webp`,
    "promise-coupons": `${BASE}/promise-coupons.webp`,
    "scratch-surprise": `${BASE}/scratch-surprise.webp`,
    "funny-certificate": `${BASE}/funny-certificate.webp`,
    "jar-of-reasons": `${BASE}/jar-of-reasons.webp`,
    "love-contract": `${BASE}/love-contract.webp`,
    "will-you-be-mine": `${BASE}/will-you-be-mine.webp`,
    "eid-salami": `${BASE}/eid-salami.webp`,
    "falgun-card": `${BASE}/falgun-card.webp`,
    "our-year-recap": `${BASE}/our-year-recap.webp`,
    "fortune-teller": `${BASE}/fortune-teller.webp`,
    "gift-box": `${BASE}/gift-box.webp`,
    "good-news-card": `${BASE}/good-news-card.webp`,
  } as Record<string, string>,
};
export const artFor = (slug: string) => ART.templates[slug] ?? ART.hero;
