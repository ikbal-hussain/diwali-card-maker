// Single source of truth for card templates.
// All coordinates are in "card units": the card is CARD_W x CARD_H, and
// x / y are the CENTER of each element. The preview scales these to the
// screen and the exporter scales them to the output image.

export const CARD_W = 360;
export const CARD_H = 480;

const text = (role, content, opts) => ({
  type: "text",
  role,
  text: content,
  x: CARD_W / 2,
  maxWidth: 300,
  align: "center",
  shadow: true,
  bold: false,
  ...opts,
});

const sticker = (char, x, y, size = 44) => ({ type: "sticker", char, x, y, size });

export const TEMPLATES = [
  {
    id: "royal-maroon",
    name: "Royal Maroon",
    background: "/templates/diwali-template-bg-img-1.jpg",
    fallbackColor: "#4a0d0d",
    elements: [
      text("title", "Happy Diwali", { y: 120, font: "Great Vibes", fontSize: 54, color: "#FFE3A3" }),
      text("message", "May the light of the diyas fill your home with joy and prosperity.", {
        y: 205, font: "Playfair Display", fontSize: 17, color: "#FFFFFF", maxWidth: 230,
      }),
      sticker("✨", 300, 60, 34),
    ],
  },
  {
    id: "golden-glow",
    name: "Golden Glow",
    background: "/templates/diwali-template-bg-img-2.jpg",
    fallbackColor: "#f6b21a",
    elements: [
      text("title", "Shubh Deepavali", { y: 150, font: "Cinzel", fontSize: 32, color: "#7A1F00", bold: true, shadow: false }),
      text("message", "Wishing you a festival of lights full of love, laughter and sweets!", {
        y: 225, font: "Playfair Display", fontSize: 17, color: "#8A2A00", maxWidth: 220, shadow: false,
      }),
    ],
  },
  {
    id: "purple-night",
    name: "Purple Night",
    background: "/templates/diwali-template-bg-img-3.jpg",
    fallbackColor: "#4b1361",
    elements: [
      text("title", "Diwali Greetings", { y: 110, font: "Lobster", fontSize: 42, color: "#FFD86B" }),
      text("message", "Peace, love and light to you and your family.", {
        y: 190, font: "Poppins", fontSize: 18, color: "#FFFFFF", maxWidth: 260,
      }),
      sticker("✨", 300, 56, 36),
    ],
  },
  {
    id: "pink-celebration",
    name: "Pink Celebration",
    background: "/templates/diwali-template-bg-img-4.jpg",
    fallbackColor: "#b01e6e",
    elements: [
      text("title", "Happy Diwali", { y: 285, font: "Dancing Script", fontSize: 52, color: "#FFFFFF", bold: true }),
      text("message", "Shine bright this festive season!", {
        y: 350, font: "Poppins", fontSize: 18, color: "#FFF3C4", maxWidth: 260,
      }),
    ],
  },
  {
    id: "navy-diamond",
    name: "Navy Diamond",
    background: "/templates/diwali-template-bg-img-5.jpg",
    fallbackColor: "#f3c44b",
    elements: [
      text("title", "शुभ दीपावली", { y: 185, font: "Yatra One", fontSize: 36, color: "#FFD86B" }),
      text("message", "आपको और आपके परिवार को दीपावली की हार्दिक शुभकामनाएँ", {
        y: 245, font: "Kalam", fontSize: 16, color: "#FFFFFF", maxWidth: 170,
      }),
    ],
  },
  {
    id: "crimson-diya",
    name: "Crimson Diya",
    background: "/templates/diwali-template-bg-img-6.jpg",
    fallbackColor: "#8e1010",
    elements: [
      text("title", "Light Up Your Diwali", { y: 75, font: "Playfair Display", fontSize: 30, color: "#FFE3A3", bold: true, maxWidth: 320 }),
      text("message", "Celebrate with joy, laughter and lots of mithai!", {
        y: 415, font: "Poppins", fontSize: 17, color: "#FFFFFF", maxWidth: 280,
      }),
    ],
  },
  {
    id: "mandala-gold",
    name: "Mandala Gold",
    background: "/templates/diwali-template-bg-img-7.jpg",
    fallbackColor: "#e9a91c",
    elements: [
      text("title", "Diwali Wishes", { y: 105, font: "Cinzel", fontSize: 36, color: "#6B1300", bold: true, shadow: false }),
      text("message", "Joy, peace and prosperity to you and yours.", {
        y: 180, font: "Playfair Display", fontSize: 18, color: "#7A1F00", maxWidth: 260, shadow: false,
      }),
    ],
  },
  {
    id: "lotus-lights",
    name: "Lotus Lights",
    background: "/templates/diwali-template-bg-img-8.jpg",
    fallbackColor: "#2b0d12",
    elements: [
      text("title", "Happy Deepavali", { y: 70, font: "Great Vibes", fontSize: 48, color: "#FFE3A3" }),
      text("message", "May your Diwali be filled with light.", {
        y: 130, font: "Poppins", fontSize: 17, color: "#FFFFFF", maxWidth: 280,
      }),
    ],
  },
];

export const STICKERS = ["🪔", "✨", "🎆", "🎇", "🌟", "💥", "🌸", "🌺", "🏵️", "🙏", "🍬", "🎁", "❤️", "🧨", "🕉️", "🌙"];

let idCounter = 0;
export const newId = () => `el-${Date.now().toString(36)}-${(idCounter++).toString(36)}`;

// Build a fresh, editable card from a template (deep copy + ids).
export function cardFromTemplate(template) {
  return {
    templateId: template.id,
    background: template.background,
    fallbackColor: template.fallbackColor,
    elements: template.elements.map((el) => ({ ...el, id: newId() })),
  };
}

export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
