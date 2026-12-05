import { useEffect, useRef, useState } from "react";
import { FaMagic, FaTimes } from "react-icons/fa";

const LANGS = [
  ["english", "English"],
  ["hindi", "हिंदी"],
  ["hinglish", "Hinglish"],
];
const TONES = [
  ["warm", "❤️ Warm"],
  ["formal", "🙏 Formal"],
  ["fun", "😄 Fun"],
  ["spiritual", "🪔 Blessings"],
];
const LENGTHS = [
  ["short", "Short"],
  ["medium", "Longer"],
];

const PREFS_KEY = "diwali-card:ai-prefs";

function Chips({ options, value, onChange, name }) {
  return (
    <div className="chips" role="radiogroup" aria-label={name}>
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          className={`chip${value === v ? " active" : ""}`}
          onClick={() => onChange(v)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Bottom sheet that asks a few questions and writes the title + message.
export default function AiSheet({ onClose, onResult }) {
  const [prefs, setPrefs] = useState(() => {
    try {
      return { recipient: "", sender: "", language: "english", tone: "warm", length: "short", ...JSON.parse(localStorage.getItem(PREFS_KEY)) };
    } catch {
      return { recipient: "", sender: "", language: "english", tone: "warm", length: "short" };
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const firstInput = useRef(null);
  const request = useRef(null);
  // Keep the latest onClose without re-running the mount effect on every
  // parent render (that would steal focus while typing).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const set = (k) => (v) => setPrefs((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    // Only auto-focus with a mouse; on phones it would pop the keyboard over the options.
    if (window.matchMedia?.("(pointer: fine)").matches) firstInput.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      // Closing the sheet cancels a pending request, so a late answer can't
      // overwrite text the user typed after they cancelled.
      request.current?.abort();
    };
  }, []);

  const generate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (controller.signal.aborted) return;
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      onResult(data);
      onClose();
    } catch (err) {
      if (controller.signal.aborted) return;
      // fetch() network failures are TypeErrors with browser-specific text
      // ("Failed to fetch", Safari "Load failed", Firefox "NetworkError…").
      const offline = err instanceof TypeError || navigator.onLine === false;
      setError(offline ? "You seem to be offline. Check your connection and try again." : err.message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <form
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-sheet-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={generate}
      >
        <div className="sheet-head">
          <h2 id="ai-sheet-title">
            <FaMagic aria-hidden /> Write my wishes
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <FaTimes />
          </button>
        </div>

        <label className="field">
          <span>Who is it for?</span>
          <input
            ref={firstInput}
            value={prefs.recipient}
            onChange={(e) => set("recipient")(e.target.value)}
            placeholder="e.g. Mom, Rahul, my team"
            maxLength={60}
            enterKeyHint="next"
          />
        </label>
        <label className="field">
          <span>From (optional)</span>
          <input
            value={prefs.sender}
            onChange={(e) => set("sender")(e.target.value)}
            placeholder="Your name"
            maxLength={40}
            enterKeyHint="go"
          />
        </label>

        <div className="field">
          <span>Language</span>
          <Chips name="Language" options={LANGS} value={prefs.language} onChange={set("language")} />
        </div>
        <div className="field">
          <span>Tone</span>
          <Chips name="Tone" options={TONES} value={prefs.tone} onChange={set("tone")} />
        </div>
        <div className="field">
          <span>Length</span>
          <Chips name="Length" options={LENGTHS} value={prefs.length} onChange={set("length")} />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? <span className="spinner" aria-hidden /> : <FaMagic aria-hidden />}
          {loading ? "Writing…" : "Write it for me"}
        </button>
        <p className="hint">This replaces the title and message on your card. You can still edit them after, or undo.</p>
      </form>
    </div>
  );
}
