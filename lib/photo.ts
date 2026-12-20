// Robust client-side photo decode + compress for the builder.
// Android Chrome createImageBitmap(file) fails on some gallery photos
// (HEIF-in-JPEG, huge dimensions, odd EXIF) even though <img> decodes
// them fine — so we try several decode paths and draw whichever works.

export type PhotoError = "heic" | "bad" | "big";

const CAP = 370_000; // chars, under server 400k cap

export async function sniffHeic(file: File): Promise<boolean> {
  if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) return true;
  try {
    const buf = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    const brand = String.fromCharCode(...buf.slice(4, 12));
    return /ftyp(heic|heix|hevc|heim|heis|hevm|hevs|mif1|mif2|msf1)/.test(brand);
  } catch { return false; }
}

type Drawable = { src: CanvasImageSource; w: number; h: number; close?: () => void };

async function viaBitmap(file: File): Promise<Drawable> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions)
    .catch(() => createImageBitmap(file));
  return { src: bmp, w: bmp.width, h: bmp.height, close: () => bmp.close?.() };
}

function viaImg(src: string): Promise<Drawable> {
  return new Promise((res, rej) => {
    const img = document.createElement("img");
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) rej(new Error("empty"));
      else res({ src: img, w, h });
    };
    img.onerror = () => rej(new Error("decode"));
    img.src = src;
  });
}

async function viaObjectUrl(file: File): Promise<Drawable> {
  const url = URL.createObjectURL(file);
  try { return await viaImg(url); }
  finally { setTimeout(() => URL.revokeObjectURL(url), 60_000); }
}

async function viaDataUrl(file: File): Promise<Drawable> {
  const dataUrl = await new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error("read"));
    r.readAsDataURL(file);
  });
  return viaImg(dataUrl);
}

function compress(d: Drawable): string {
  const steps: Array<[number, number]> = [
    [1000, 0.82], [900, 0.78], [800, 0.72], [700, 0.66],
    [600, 0.6], [500, 0.54], [420, 0.48], [340, 0.42],
  ];
  let out = "";
  for (const [maxSide, q] of steps) {
    const scale = Math.min(1, maxSide / Math.max(d.w, d.h));
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(d.w * scale));
    cv.height = Math.max(1, Math.round(d.h * scale));
    const ctx = cv.getContext("2d");
    if (!ctx) break;
    ctx.fillStyle = "#ffffff"; // alpha PNG/GIF -> white, not black
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(d.src, 0, 0, cv.width, cv.height);
    out = cv.toDataURL("image/jpeg", q);
    if (out.length < CAP) return out;
  }
  return out;
}

export async function processPhoto(file: File): Promise<{ ok: true; dataUrl: string } | { ok: false; error: PhotoError }> {
  if (file.size > 40_000_000) return { ok: false, error: "big" };
  const heic = await sniffHeic(file);
  const attempts: Array<() => Promise<Drawable>> = [
    () => viaObjectUrl(file), // <img> decodes the widest range on Android/iOS
    () => viaBitmap(file),
    () => viaDataUrl(file),
  ];
  for (const attempt of attempts) {
    try {
      const d = await attempt();
      const dataUrl = compress(d);
      d.close?.();
      if (dataUrl && dataUrl.length < 400_000 && dataUrl.startsWith("data:image/jpeg")) {
        return { ok: true, dataUrl };
      }
    } catch { /* try next decode path */ }
  }
  return { ok: false, error: heic ? "heic" : "bad" };
}
