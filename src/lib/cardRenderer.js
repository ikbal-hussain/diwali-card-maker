// Shared layout + rendering for the card.
// The on-screen preview and the exported image both use wrapLines(), so
// the text breaks in exactly the same places in both.
import { CARD_W, CARD_H } from "../data/templates";
import { fontStack } from "../data/fonts";

export const LINE_HEIGHT = 1.25;
export const EXPORT_SCALE = 3; // 360x480 card units -> 1080x1440 px image
export const TEXT_SHADOW = "0 2px 6px rgba(0,0,0,0.6)";
export const EMOJI_STACK = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

let measureCtx;
const getMeasureCtx = () => {
  if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
  return measureCtx;
};

export const fontString = (el, scale = 1) =>
  `${el.bold ? 700 : 400} ${el.fontSize * scale}px ${fontStack(el.font)}`;

// Word-wrap text to the element's maxWidth. Explicit newlines are kept.
// Words longer than the line are broken by character.
export function wrapLines(el) {
  const ctx = getMeasureCtx();
  ctx.font = fontString(el);
  const out = [];
  for (const para of String(el.text || "").split("\n")) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push("");
      continue;
    }
    let line = "";
    for (let word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= el.maxWidth) {
        line = candidate;
        continue;
      }
      if (line) out.push(line);
      // Break a single over-long word.
      while (ctx.measureText(word).width > el.maxWidth && word.length > 1) {
        let cut = word.length - 1;
        while (cut > 1 && ctx.measureText(word.slice(0, cut)).width > el.maxWidth) cut--;
        out.push(word.slice(0, cut));
        word = word.slice(cut);
      }
      line = word;
    }
    out.push(line);
  }
  return out;
}

// Size of an element's box in card units (used for hit areas + clamping).
export function elementBox(el) {
  if (el.type === "text") {
    const lines = wrapLines(el);
    return { w: el.maxWidth, h: Math.max(1, lines.length) * el.fontSize * LINE_HEIGHT };
  }
  if (el.type === "sticker") return { w: el.size * 1.25, h: el.size * 1.25 };
  if (el.type === "image") return { w: el.width, h: el.width * el.aspect };
  return { w: 0, h: 0 };
}

// Keep at least part of every element on the card.
export function clampPosition(el, x, y) {
  const { w, h } = elementBox(el);
  const minVisible = 24;
  return {
    x: Math.min(CARD_W + w / 2 - minVisible, Math.max(minVisible - w / 2, x)),
    y: Math.min(CARD_H + h / 2 - minVisible, Math.max(minVisible - h / 2, y)),
  };
}

const imageCache = new Map();
export function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = () => {
          imageCache.delete(src);
          reject(new Error(`Could not load image ${src.slice(0, 60)}`));
        };
        img.src = src;
      })
    );
  }
  return imageCache.get(src);
}

// Wait until every font used on the card is ready, so canvas text is correct.
export async function ensureFonts(card) {
  if (!document.fonts?.load) return;
  const loads = card.elements
    .filter((el) => el.type === "text")
    .map((el) => document.fonts.load(fontString(el), el.text || "a").catch(() => null));
  await Promise.all(loads);
}

function drawCover(ctx, img, w, h) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

export async function renderCard(card, scale = EXPORT_SCALE) {
  await ensureFonts(card);
  const canvas = document.createElement("canvas");
  canvas.width = CARD_W * scale;
  canvas.height = CARD_H * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = card.fallbackColor || "#4a0d0d";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  if (card.background) {
    try {
      drawCover(ctx, await loadImage(card.background), CARD_W, CARD_H);
    } catch {
      /* keep the fallback colour */
    }
  }

  for (const el of card.elements) {
    ctx.save();
    if (el.type === "text") {
      const lines = wrapLines(el);
      ctx.font = fontString(el);
      ctx.fillStyle = el.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (el.shadow) {
        ctx.shadowColor = "rgba(0,0,0,0.6)";
        ctx.shadowBlur = 6 * scale;
        ctx.shadowOffsetY = 2 * scale;
      }
      const lh = el.fontSize * LINE_HEIGHT;
      const top = el.y - (lines.length * lh) / 2;
      lines.forEach((line, i) => ctx.fillText(line, el.x, top + lh * (i + 0.5)));
    } else if (el.type === "sticker") {
      ctx.font = `${el.size}px ${EMOJI_STACK}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(el.char, el.x, el.y);
    } else if (el.type === "image") {
      try {
        const img = await loadImage(el.src);
        const w = el.width;
        const h = el.width * el.aspect;
        const x = el.x - w / 2;
        const y = el.y - h / 2;
        const border = el.frame ? 4 : 0;
        if (el.frame) {
          ctx.shadowColor = "rgba(0,0,0,0.35)";
          ctx.shadowBlur = 8 * scale;
          ctx.fillStyle = "#fff";
          roundRectPath(ctx, x - border, y - border, w + border * 2, h + border * 2, 12);
          ctx.fill();
          ctx.shadowColor = "transparent";
        }
        roundRectPath(ctx, x, y, w, h, el.frame ? 9 : 0);
        ctx.clip();
        ctx.drawImage(img, x, y, w, h);
      } catch {
        /* skip a broken image rather than failing the whole card */
      }
    }
    ctx.restore();
  }
  return canvas;
}

export async function renderCardBlob(card) {
  const canvas = await renderCard(card);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), "image/jpeg", 0.92)
  );
}

// Shrink a user photo (phones give 12MP+) to something light enough to
// edit smoothly and to keep in localStorage. Returns { src, aspect }.
export async function prepareUpload(file, maxSide = 1200) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("That file doesn't look like an image."));
      i.src = url;
    });
    const s = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * s);
    c.height = Math.round(img.naturalHeight * s);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    // Keep transparency for cut-outs/logos; JPEG for ordinary photos (smaller).
    const mayHaveAlpha = /png|webp|gif|svg/.test(file.type);
    const src = mayHaveAlpha ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.85);
    return { src, aspect: c.height / c.width };
  } finally {
    URL.revokeObjectURL(url);
  }
}
