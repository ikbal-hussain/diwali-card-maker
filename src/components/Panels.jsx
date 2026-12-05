import { useRef, useState } from "react";
import { FaImage, FaCamera, FaUndoAlt } from "react-icons/fa";
import { CARD_W, CARD_H, STICKERS, TEMPLATES } from "../data/templates";
import { prepareUpload } from "../lib/cardRenderer";

export function TemplatesPanel({ card, onPick }) {
  return (
    <div className="panel">
      <div className="template-strip" role="list">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            role="listitem"
            className={`template-thumb${card.templateId === t.id ? " active" : ""}`}
            style={{ backgroundImage: `url("${t.background}")`, backgroundColor: t.fallbackColor }}
            onClick={() => onPick(t.id)}
            aria-label={`Use the ${t.name} design`}
            aria-pressed={card.templateId === t.id}
          >
            <span>{t.name}</span>
          </button>
        ))}
      </div>
      <p className="hint">Switching designs keeps your own words and photos.</p>
    </div>
  );
}

export function StickersPanel({ onAdd }) {
  const count = useRef(0);
  const add = (char) => {
    // Spread new stickers out a little so they don't stack exactly.
    const n = count.current++;
    const x = CARD_W / 2 + ((n % 5) - 2) * 40;
    const y = CARD_H * 0.62 + (Math.floor(n / 5) % 3) * 40;
    onAdd({ type: "sticker", char, x, y, size: 48 });
  };
  return (
    <div className="panel">
      <div className="sticker-grid">
        {STICKERS.map((s) => (
          <button key={s} className="sticker-btn" onClick={() => add(s)} aria-label={`Add ${s} sticker`}>
            {s}
          </button>
        ))}
      </div>
      <p className="hint">
        <span className="only-touch">Tap to add, then drag it on the card. Tap a sticker on the card to resize or delete it.</span>
        <span className="only-mouse">Click to add, then drag it on the card. Click a sticker on the card to resize it, or press Delete to remove it.</span>
      </p>
    </div>
  );
}

export function PhotoPanel({ card, onAddPhoto, onSetBackground, photosNotSaved }) {
  const photoInput = useRef(null);
  const bgInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handle = (fn) => async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      await fn(file);
    } catch (err) {
      setError(err.message || "Could not use that photo.");
    } finally {
      setBusy(false);
    }
  };

  const addPhoto = handle(async (file) => {
    const { src, aspect } = await prepareUpload(file, 900);
    const width = aspect > 1.2 ? 140 : 180;
    onAddPhoto({ type: "image", src, aspect, width, x: CARD_W / 2, y: CARD_H * 0.6, frame: true });
  });
  const setBg = handle(async (file) => {
    const { src } = await prepareUpload(file, 1440);
    onSetBackground(src);
  });

  return (
    <div className="panel">
      <input ref={photoInput} type="file" accept="image/*" hidden onChange={addPhoto} />
      <input ref={bgInput} type="file" accept="image/*" hidden onChange={setBg} />
      <button className="btn btn-ghost btn-block" disabled={busy} onClick={() => photoInput.current.click()}>
        <FaCamera aria-hidden /> Add a photo to the card
      </button>
      <button className="btn btn-ghost btn-block" disabled={busy} onClick={() => bgInput.current.click()}>
        <FaImage aria-hidden /> Use a photo as the background
      </button>
      {card.customBackground && (
        <button className="btn btn-link" onClick={() => onSetBackground(null)}>
          <FaUndoAlt aria-hidden /> Back to the design&apos;s background
        </button>
      )}
      {busy && <p className="hint">Preparing photo…</p>}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {photosNotSaved && (
        <p className="form-error" role="status">
          Your photos are too big to keep if you close this page. Share or save your card before leaving.
        </p>
      )}
      <p className="hint">
        <span className="only-touch">Photos stay on your phone. Nothing is uploaded.</span>
        <span className="only-mouse">Photos stay on your computer. Nothing is uploaded.</span>
      </p>
    </div>
  );
}
