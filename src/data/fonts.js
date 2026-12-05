// Fonts offered in the editor. All are loaded from Google Fonts in index.html,
// so the preview and the exported image use exactly the same glyphs.
// The Devanagari fonts let people write greetings in Hindi / Marathi.
export const FONTS = [
  { family: "Playfair Display", label: "Playfair (elegant)" },
  { family: "Great Vibes", label: "Great Vibes (script)" },
  { family: "Dancing Script", label: "Dancing Script" },
  { family: "Cinzel", label: "Cinzel (royal)" },
  { family: "Lobster", label: "Lobster (bold fun)" },
  { family: "Poppins", label: "Poppins (clean)" },
  { family: "Yatra One", label: "Yatra One (हिंदी festive)" },
  { family: "Kalam", label: "Kalam (हिंदी handwriting)" },
  { family: "Tiro Devanagari Hindi", label: "Tiro (हिंदी classic)" },
];

export const FONT_FAMILIES = FONTS.map((f) => f.family);

// Fallback stack so Devanagari text always renders even if a Latin-only font is picked.
export const fontStack = (family) =>
  `"${family}", "Tiro Devanagari Hindi", "Noto Sans Devanagari", serif`;
