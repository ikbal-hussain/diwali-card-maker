import { useRef, useState } from "react";
import { FaBold, FaMagic } from "react-icons/fa";
import { FONTS } from "../data/fonts";
import { CARD_W } from "../data/templates";
import AiSheet from "./AiSheet";

const SWATCHES = ["#FFFFFF", "#FFE3A3", "#FFD86B", "#FF9933", "#E53935", "#8A2A00", "#6A1B9A", "#000000"];

const DEFAULTS = {
  title: { type: "text", role: "title", text: "Happy Diwali", y: 110, font: "Great Vibes", fontSize: 48, color: "#FFE3A3", bold: false, shadow: true, maxWidth: 300, align: "center", x: CARD_W / 2 },
  message: { type: "text", role: "message", text: "Wishing you joy and light.", y: 190, font: "Poppins", fontSize: 18, color: "#FFFFFF", bold: false, shadow: true, maxWidth: 280, align: "center", x: CARD_W / 2 },
};

function TextControls({ label, el, role, onChange, onAdd }) {
  // Typing / sliding makes one undo step per gesture, not one per keystroke.
  const fresh = useRef(true);
  const startEdit = () => (fresh.current = true);
  const live = (patch) => {
    onChange(patch, { commit: fresh.current });
    fresh.current = false;
  };
  if (!el) {
    return (
      <section className="text-block">
        <h3>{label}</h3>
        <button className="btn btn-ghost" onClick={() => onAdd(DEFAULTS[role])}>
          + Add {label.toLowerCase()}
        </button>
      </section>
    );
  }
  const id = `txt-${role}`;
  return (
    <section className="text-block">
      <label htmlFor={id}>
        <h3>{label}</h3>
      </label>
      <textarea
        id={id}
        className="text-input"
        rows={role === "title" ? 1 : 3}
        value={el.text}
        maxLength={role === "title" ? 60 : 300}
        onFocus={startEdit}
        onChange={(e) => live({ text: e.target.value })}
        placeholder={role === "title" ? "Happy Diwali" : "Your message"}
      />
      <div className="row">
        <select
          aria-label={`${label} font`}
          className="select"
          value={el.font}
          onChange={(e) => onChange({ font: e.target.value })}
          style={{ fontFamily: `"${el.font}"` }}
        >
          {FONTS.map((f) => (
            <option key={f.family} value={f.family} style={{ fontFamily: `"${f.family}"` }}>
              {f.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className={`icon-btn toggle${el.bold ? " active" : ""}`}
          aria-pressed={el.bold}
          aria-label="Bold"
          onClick={() => onChange({ bold: !el.bold })}
        >
          <FaBold />
        </button>
        <button
          type="button"
          className={`icon-btn toggle${el.shadow ? " active" : ""}`}
          aria-pressed={el.shadow}
          aria-label="Text shadow (easier to read on photos)"
          title="Text shadow"
          onClick={() => onChange({ shadow: !el.shadow })}
        >
          S
        </button>
      </div>
      <label className="slider-row">
        <span>Size</span>
        <input
          type="range"
          min={role === "title" ? 18 : 10}
          max={role === "title" ? 80 : 40}
          value={el.fontSize}
          onPointerDown={startEdit}
          onKeyDown={startEdit}
          onChange={(e) => live({ fontSize: Number(e.target.value) })}
        />
        <output>{el.fontSize}</output>
      </label>
      <div className="swatches" role="group" aria-label={`${label} colour`}>
        {SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            className={`swatch${el.color.toUpperCase() === c ? " active" : ""}`}
            style={{ background: c }}
            aria-label={`Colour ${c}`}
            onClick={() => onChange({ color: c })}
          />
        ))}
        <label className="swatch swatch-custom" title="Custom colour">
          <input type="color" value={el.color} onChange={(e) => onChange({ color: e.target.value })} aria-label="Custom colour" />
        </label>
      </div>
    </section>
  );
}

export default function TextPanel({ card, cardApi }) {
  const [aiOpen, setAiOpen] = useState(false);
  const title = card.elements.find((e) => e.role === "title");
  const message = card.elements.find((e) => e.role === "message");

  const add = (tpl) => cardApi.addElement(tpl);
  const change = (role) => (patch, opts) => cardApi.updateRole(role, patch, opts);

  const applyAi = ({ title: t, message: m }) => {
    cardApi.checkpoint();
    if (title) cardApi.updateRole("title", { text: t }, { commit: false });
    else add({ ...DEFAULTS.title, text: t });
    if (message) cardApi.updateRole("message", { text: m }, { commit: false });
    else add({ ...DEFAULTS.message, text: m });
  };

  return (
    <div className="panel">
      <button className="btn btn-ai btn-block" onClick={() => setAiOpen(true)}>
        <FaMagic aria-hidden /> Write my wishes with AI
      </button>
      <TextControls label="Title" role="title" el={title} onChange={change("title")} onAdd={add} />
      <TextControls label="Message" role="message" el={message} onChange={change("message")} onAdd={add} />
      {aiOpen && <AiSheet onClose={() => setAiOpen(false)} onResult={applyAi} />}
    </div>
  );
}
