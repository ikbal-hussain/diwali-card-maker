import { Link } from "react-router-dom";
import { FaMagic, FaWhatsapp, FaMobileAlt, FaCamera, FaLanguage, FaLock } from "react-icons/fa";
import { useSeo } from "../hooks/useSeo";

const FEATURES = [
  [FaMobileAlt, "Made for your phone", "Design with your thumb: drag, tap to resize, and everything fits your screen."],
  [FaMagic, "AI writes your wishes", "Say who it's for and pick a tone. Get a title and message in seconds."],
  [FaLanguage, "English, Hindi or Hinglish", "Write and design in Devanagari with festive Hindi fonts."],
  [FaCamera, "Add your own photo", "Put a family photo on the card or use it as the whole background."],
  [FaWhatsapp, "Share straight to WhatsApp", "One tap opens your phone's share sheet with the finished image."],
  [FaLock, "Private by default", "Your photos never leave your phone. No sign-up, no watermark."],
];

const FAQ = [
  ["Is the Diwali Card Maker free?", "Yes. It is completely free, with no sign-up and no watermark on your card."],
  [
    "How do I send my Diwali card on WhatsApp?",
    "Tap “Share card” on your phone and choose WhatsApp. The finished image is attached automatically. On a computer, tap “Download card” and attach the image in WhatsApp Web.",
  ],
  ["Can I write my Diwali wishes in Hindi?", "Yes. Type in Hindi, pick a Hindi font, or ask the AI to write your wishes in Hindi or Hinglish."],
  ["Are my photos uploaded anywhere?", "No. Photos are processed on your device and are never uploaded. Only if you use the AI wish writer are the names you type (who it's for and who it's from) sent to our AI provider to write your wishes."],
  ["What size is the downloaded card?", "Cards are saved as a sharp 1080 × 1440 pixel JPG, perfect for WhatsApp, Instagram stories and printing."],
];

export default function AboutPage() {
  useSeo({
    title: "Features & FAQ – Diwali Card Maker",
    description:
      "Everything the free Diwali Card Maker can do: AI wishes in English and Hindi, your own photos, stickers and one-tap WhatsApp sharing. Plus answers to common questions.",
    path: "/features",
  });

  return (
    <div className="page">
      <h1>Make a Diwali card in one minute</h1>
      <p className="lead">A free greeting card maker built for phones.</p>
      <ul className="feature-list">
        {FEATURES.map(([Icon, title, text]) => (
          <li key={title}>
            <Icon className="feature-icon" aria-hidden />
            <div>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link className="btn btn-primary btn-block" to="/">
        Start making your card
      </Link>

      <h2 className="faq-title">Frequently asked questions</h2>
      <div className="faq">
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
