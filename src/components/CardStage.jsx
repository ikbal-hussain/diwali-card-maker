import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CARD_W, CARD_H } from "../data/templates";
import { fontStack } from "../data/fonts";
import { wrapLines, elementBox, clampPosition, LINE_HEIGHT, TEXT_SHADOW, EMOJI_STACK } from "../lib/cardRenderer";

// Re-render when web fonts finish loading so line wrapping is re-measured.
function useFontsVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!document.fonts) return;
    const bump = () => setV((n) => n + 1);
    document.fonts.addEventListener?.("loadingdone", bump);
    document.fonts.ready.then(bump);
    return () => document.fonts.removeEventListener?.("loadingdone", bump);
  }, []);
  return v;
}

function useScale(ref) {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScale(el.clientWidth / CARD_W || 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return scale;
}

function ElementView({ el }) {
  if (el.type === "text") {
    const lines = wrapLines(el);
    return (
      <div
        className="el-text"
        style={{
          fontFamily: fontStack(el.font),
          fontSize: el.fontSize,
          fontWeight: el.bold ? 700 : 400,
          color: el.color,
          lineHeight: LINE_HEIGHT,
          textShadow: el.shadow ? TEXT_SHADOW : "none",
        }}
      >
        {lines.map((l, i) => (
          <div key={i} className="el-line">
            {l || " "}
          </div>
        ))}
      </div>
    );
  }
  if (el.type === "sticker") {
    return (
      <div className="el-sticker" style={{ fontSize: el.size, fontFamily: EMOJI_STACK }}>
        {el.char}
      </div>
    );
  }
  if (el.type === "image") {
    return <img className={`el-image${el.frame ? " framed" : ""}`} src={el.src} alt="Your photo" draggable={false} />;
  }
  return null;
}

export default function CardStage({ card, selectedId, onSelect, onMove, onDragStart, interactive = true, label }) {
  const wrapRef = useRef(null);
  const scale = useScale(wrapRef);
  useFontsVersion();
  const drag = useRef(null);

  const handlePointerDown = (e, el) => {
    if (!interactive) return;
    e.stopPropagation();
    onSelect?.(el.id);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { id: el.id, el, px: e.clientX, py: e.clientY, x: el.x, y: el.y, moved: false };
  };

  const handlePointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.px) / scale;
    const dy = (e.clientY - d.py) / scale;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 3) return; // a tap, not a drag
      d.moved = true;
      onDragStart?.();
    }
    const { x, y } = clampPosition(d.el, d.x + dx, d.y + dy);
    onMove?.(d.id, x, y);
  };

  const endDrag = () => {
    drag.current = null;
  };

  return (
    <div
      ref={wrapRef}
      className={`card-stage${interactive ? " interactive" : ""}`}
      style={{ height: CARD_H * scale }}
      onPointerDown={() => interactive && onSelect?.(null)}
      role={interactive ? "application" : "img"}
      aria-label={label || "Diwali card preview"}
    >
      <div
        className="card-surface"
        style={{
          width: CARD_W,
          height: CARD_H,
          transform: `scale(${scale})`,
          backgroundColor: card.fallbackColor,
          backgroundImage: card.background ? `url("${card.background}")` : "none",
        }}
      >
        {card.elements.map((el) => {
          const { w, h } = elementBox(el);
          return (
            <div
              key={el.id}
              className={`card-el${el.id === selectedId ? " selected" : ""}`}
              style={{ left: el.x - w / 2, top: el.y - h / 2, width: w, height: h }}
              onPointerDown={(e) => handlePointerDown(e, el)}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <ElementView el={el} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
