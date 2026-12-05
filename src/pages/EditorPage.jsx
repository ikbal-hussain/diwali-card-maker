import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaWhatsapp, FaDownload, FaUndo, FaVolumeUp, FaVolumeMute } from "react-icons/fa";
import CardStage from "../components/CardStage";
import TextPanel from "../components/TextPanel";
import SelectionBar from "../components/SelectionBar";
import { TemplatesPanel, StickersPanel, PhotoPanel } from "../components/Panels";
import Celebration from "../components/Celebration";
import { renderCardBlob, clampPosition } from "../lib/cardRenderer";
import { canShareFiles, downloadBlob, shareBlob } from "../lib/share";
import { useSeo } from "../hooks/useSeo";

const TABS = [
  ["design", "Design"],
  ["text", "Text"],
  ["stickers", "Stickers"],
  ["photo", "Photo"],
];
const SOUND_KEY = "diwali-card:sound";
// Storage can throw (blocked cookies, some in-app browsers); never crash on it.
const readSound = () => {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
};

export default function EditorPage({ cardApi }) {
  useSeo({
    title: "Diwali Card Maker – Free Diwali Greeting Cards with AI Wishes",
    description:
      "Make a beautiful Diwali greeting card on your phone in a minute. Pick a design, write wishes with AI in English or Hindi, add photos and stickers, and share on WhatsApp. Free, no sign-up.",
    path: "/",
  });

  const { card } = cardApi;
  const [tab, setTab] = useState("design");
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [celebrate, setCelebrate] = useState(0);
  const [soundOn, setSoundOn] = useState(readSound);
  const [shareReady] = useState(canShareFiles);
  const audio = useRef(null);
  const cache = useRef({ card: null, blob: null });
  const panelRef = useRef(null);

  const selected = card.elements.find((e) => e.id === selectedId) || null;

  // Pre-render the image shortly after edits stop, so tapping Share can open
  // the share sheet immediately (iOS Safari requires that).
  useEffect(() => {
    if (cache.current.card === card) return;
    const t = setTimeout(() => {
      renderCardBlob(card)
        .then((blob) => (cache.current = { card, blob }))
        .catch(() => {});
    }, 700);
    return () => clearTimeout(t);
  }, [card]);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(""), 4000);
    return () => clearTimeout(t);
  }, [status]);

  const getBlob = async () => {
    if (cache.current.card === card && cache.current.blob) return cache.current.blob;
    const blob = await renderCardBlob(card);
    cache.current = { card, blob };
    return blob;
  };

  const party = useCallback(() => {
    setCelebrate((n) => n + 1);
    if (soundOn) {
      audio.current ??= new Audio("/sounds/firecracker.mp3");
      audio.current.currentTime = 0;
      audio.current.play().catch(() => {});
    }
  }, [soundOn]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    try {
      localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      /* not persisted; fine */
    }
    if (next) {
      audio.current ??= new Audio("/sounds/firecracker.mp3");
      audio.current.currentTime = 0;
      audio.current.play().catch(() => {});
    }
  };

  const download = async () => {
    setSelectedId(null);
    setBusy(true);
    try {
      downloadBlob(await getBlob());
      setStatus("Saved! Check your downloads / Photos.");
      party();
    } catch {
      setStatus("Sorry, the image could not be created. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    setSelectedId(null);
    if (!shareReady) return download();
    setBusy(true);
    try {
      const result = await shareBlob(await getBlob());
      if (result === "shared") {
        setStatus("Shared! Happy Diwali 🪔");
        party();
      } else if (result === "needs-tap") {
        setStatus("Your card is ready. Tap Share once more.");
      } else if (result === "unsupported") {
        await download();
      }
    } catch {
      setStatus("Sharing failed. Try Download instead.");
    } finally {
      setBusy(false);
    }
  };

  // Keyboard shortcuts for computers (phones never fire these without a keyboard).
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      if (t instanceof Element && t.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      // While a pop-up (the AI sheet) is open, never edit the card hidden behind it.
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      // e.code also works on Hindi / other non-Latin keyboard layouts.
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && (e.code === "KeyZ" || e.key.toLowerCase() === "z")) {
        e.preventDefault();
        cardApi.undo();
        return;
      }
      if (!selected || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        setSelectedId(null);
      } else if (e.key === "Delete" || (e.key === "Backspace" && selected.type !== "text")) {
        // Backspace on a selected title/message is usually meant as "erase a letter",
        // so it only removes stickers and photos; Delete removes anything.
        e.preventDefault();
        cardApi.removeElement(selected.id);
        setSelectedId(null);
      } else if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        const { x, y } = clampPosition(selected, selected.x + dx, selected.y + dy);
        if (x === selected.x && y === selected.y) return; // at the edge: no empty undo step
        if (!e.repeat) cardApi.checkpoint(); // one undo step per press / hold
        cardApi.updateElement(selected.id, { x, y }, { commit: false });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, cardApi]);

  const openTab = (id) => {
    setTab(id);
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const addAndSelect = (el) => {
    const id = cardApi.addElement(el);
    setSelectedId(id);
  };

  return (
    <div className="editor">
      <section className="editor-stage" aria-label="Your card">
        <h1 className="editor-title">Make your Diwali card</h1>
        <p className="hint stage-tip">
          <span className="only-touch">Drag to move · tap an item to resize or delete</span>
          <span className="only-mouse">Drag to move · click an item to resize · Delete removes it</span>
        </p>
        <div className="stage-frame">
          <CardStage
            card={card}
            selectedId={selectedId}
            onSelect={(id) => {
              setSelectedId(id);
              const el = card.elements.find((e) => e.id === id);
              if (el?.type === "text") setTab("text");
            }}
            onDragStart={cardApi.checkpoint}
            onMove={(id, x, y) => cardApi.updateElement(id, { x, y }, { commit: false })}
            label="Your Diwali card. Drag items to move them."
          />
          <Celebration trigger={celebrate} />
        </div>

        {selected ? (
          <SelectionBar
            el={selected}
            onChange={(patch, opts) => cardApi.updateElement(selected.id, patch, opts)}
            onDelete={() => {
              cardApi.removeElement(selected.id);
              setSelectedId(null);
            }}
            onDone={() => setSelectedId(null)}
            onEditText={() => {
              openTab("text");
              setTimeout(() => document.getElementById(`txt-${selected.role}`)?.focus(), 300);
            }}
          />
        ) : (
          <div className="stage-tools">
            <button className="btn-link" onClick={cardApi.undo} disabled={!cardApi.canUndo} title="Undo (Ctrl/⌘ + Z)">
              <FaUndo aria-hidden /> Undo
            </button>
            <button
              className="btn-link"
              onClick={() => {
                cardApi.startOver();
                setSelectedId(null);
              }}
            >
              Start over
            </button>
            <span className="spacer" />
            <button className="icon-btn" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? "Sound on" : "Sound off"}>
              {soundOn ? <FaVolumeUp /> : <FaVolumeMute />}
            </button>
          </div>
        )}
        <div className="action-bar">
          <p className="status" role="status" aria-live="polite">
            {status}
          </p>
          <div className="action-buttons">
            {shareReady ? (
              <>
                <button className="btn btn-ghost" onClick={download} disabled={busy} aria-label="Save image">
                  <FaDownload aria-hidden /> Save
                </button>
                <button className="btn btn-primary" onClick={share} disabled={busy}>
                  {busy ? <span className="spinner" aria-hidden /> : <FaWhatsapp aria-hidden />} Share card
                </button>
              </>
            ) : (
              <button className="btn btn-primary" onClick={download} disabled={busy}>
                {busy ? <span className="spinner" aria-hidden /> : <FaDownload aria-hidden />} Download card
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="editor-panel" ref={panelRef} aria-label="Edit your card">
        <div className="tabs" role="tablist">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls="tabpanel"
              className={`tab${tab === id ? " active" : ""}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div id="tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === "design" && <TemplatesPanel card={card} onPick={cardApi.applyTemplate} />}
          {tab === "text" && <TextPanel card={card} cardApi={cardApi} />}
          {tab === "stickers" && <StickersPanel onAdd={addAndSelect} />}
          {tab === "photo" && (
            <PhotoPanel
              card={card}
              onAddPhoto={addAndSelect}
              onSetBackground={cardApi.setBackground}
              photosNotSaved={cardApi.photosNotSaved}
            />
          )}
        </div>
      </section>

      <section className="how-it-works">
        <h2>How to make a Diwali card</h2>
        <ol>
          <li>
            Pick one of our <Link to="/templates">Diwali card designs</Link>.
          </li>
          <li>Type your wishes, or let AI write them in English, Hindi or Hinglish.</li>
          <li>Add stickers or a family photo, and drag things where you like.</li>
          <li>Tap Share to send the card on WhatsApp, or save it to your phone.</li>
        </ol>
      </section>

    </div>
  );
}
