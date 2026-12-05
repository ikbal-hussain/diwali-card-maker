import { useRef } from "react";
import { FaTrashAlt, FaCheck, FaPen } from "react-icons/fa";

const RANGES = {
  text: { key: "fontSize", min: 10, max: 80 },
  sticker: { key: "size", min: 20, max: 160 },
  image: { key: "width", min: 60, max: 340 },
};

// Contextual controls for the element tapped on the card.
export default function SelectionBar({ el, onChange, onDelete, onDone, onEditText }) {
  const fresh = useRef(true);
  if (!el) return null;
  const range = RANGES[el.type];
  const label = el.type === "text" ? (el.role === "title" ? "Title" : "Message") : el.type === "sticker" ? el.char : "Photo";

  return (
    <div className="selection-bar" role="toolbar" aria-label="Selected item">
      <span className="sel-label">{label}</span>
      <label className="sel-slider">
        <span className="sr-only">Size</span>
        <input
          type="range"
          min={range.min}
          max={range.max}
          value={el[range.key]}
          onPointerDown={() => (fresh.current = true)}
          onKeyDown={() => (fresh.current = true)}
          onChange={(e) => {
            onChange({ [range.key]: Number(e.target.value) }, { commit: fresh.current });
            fresh.current = false;
          }}
          aria-label="Size"
        />
      </label>
      {el.type === "text" && (
        <button className="icon-btn" onClick={onEditText} aria-label="Edit text">
          <FaPen />
        </button>
      )}
      <button className="icon-btn danger" onClick={onDelete} aria-label="Delete">
        <FaTrashAlt />
      </button>
      <button className="icon-btn" onClick={onDone} aria-label="Done">
        <FaCheck />
      </button>
    </div>
  );
}
