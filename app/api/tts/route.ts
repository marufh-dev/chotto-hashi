import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { clientKey, err, guard } from "@/lib/api";
import { rateLimit, ttsMemoryGet, ttsMemoryPut, ttsStorageGet, ttsStoragePut } from "@/lib/store";
import { planTts } from "@/lib/banglish";

// Server-side Bangla/English TTS so voice works on devices with no bn voice
// installed. Upstream is Google Translate's unofficial translate_tts
// endpoint (client=tw-ob): free, no key, but undocumented and can break or
// rate-limit at any time — the frontend falls back to browser speechSynthesis
// on any failure here. Results are cached by sha256(text+locale) in memory
// and, when Supabase is configured, in the public Storage bucket "tts".
// POST {text, locale} and GET ?text=&locale= (for <audio src>) both work.

const MAX_TEXT = 1200;
const MAX_CHUNK = 170; // upstream limit is ~200 chars per request

function chunkText(text: string): string[] {
  const sentences = text.match(/[^।.!?\n]+[।.!?]?/g)?.map(s => s.trim()).filter(Boolean) ?? [text];
  const chunks: string[] = [];
  let current = "";
  const pushLong = (s: string) => {
    let rest = s;
    while (rest.length > MAX_CHUNK) {
      let cut = rest.lastIndexOf(" ", MAX_CHUNK);
      if (cut < 40) cut = MAX_CHUNK;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) current = rest;
  };
  for (const sentence of sentences) {
    if (sentence.length > MAX_CHUNK) {
      if (current) { chunks.push(current); current = ""; }
      pushLong(sentence);
    } else if ((current + " " + sentence).trim().length <= MAX_CHUNK) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);
      current = sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks.filter(Boolean);
}

async function fetchChunk(chunk: string, locale: string): Promise<Buffer> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${locale}&q=${encodeURIComponent(chunk)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      Referer: "https://translate.google.com/",
    },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`tts_upstream_${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const type = res.headers.get("content-type") ?? "";
  const looksMp3 = buf.length > 100 && (buf.subarray(0, 3).toString("latin1") === "ID3" || buf[0] === 0xff);
  if (!type.includes("audio") && !looksMp3) throw new Error("tts_bad_audio");
  return buf;
}

function audioResponse(buf: Buffer, cache: "hit" | "miss") {
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(buf.length),
      "Cache-Control": "public, max-age=86400, immutable",
      "X-TTS-Cache": cache,
    },
  });
}

async function handle(text: string, locale: string) {
  const raw = text.trim().slice(0, MAX_TEXT);
  if (!raw) return err("missing_text");
  // Safety net: Banglish sent straight here (old gifts, direct calls) is
  // converted to Bangla script and read in the Bangla voice. Pure English
  // and pure Bangla pass through unchanged.
  const plan = planTts(raw);
  const clean = plan.ttsText.slice(0, MAX_TEXT);
  const lang = plan.kind === "banglish" ? "bn" : locale === "en" ? "en" : "bn";
  const key = createHash("sha256").update(`${lang}:${clean}`).digest("hex");
  const mem = ttsMemoryGet(key);
  if (mem) return audioResponse(mem, "hit");
  const stored = await ttsStorageGet(key);
  if (stored) { ttsMemoryPut(key, stored); return audioResponse(stored, "hit"); }
  let buf: Buffer;
  try {
    const parts: Buffer[] = [];
    for (const chunk of chunkText(clean)) parts.push(await fetchChunk(chunk, lang));
    buf = Buffer.concat(parts);
  } catch {
    return err("tts_failed", 502);
  }
  ttsMemoryPut(key, buf);
  void ttsStoragePut(key, buf);
  return audioResponse(buf, "miss");
}

export async function POST(req: Request) {
  const blocked = guard(req, "tts", 30); if (blocked) return blocked;
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const text = typeof body.text === "string" ? body.text : "";
  const locale = typeof body.locale === "string" ? body.locale : "bn";
  return handle(text, locale);
}

export async function GET(req: Request) {
  if (!rateLimit(`tts:${clientKey(req)}`, 30, 60_000)) return err("rate_limited", 429);
  const url = new URL(req.url);
  return handle(url.searchParams.get("text") ?? "", url.searchParams.get("locale") ?? "bn");
}
