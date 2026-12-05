import { useCallback, useEffect, useRef, useState } from "react";
import { TEMPLATES, cardFromTemplate, getTemplate, newId } from "../data/templates";

const STORAGE_KEY = "diwali-card:v2";
const MAX_HISTORY = 40;

function loadSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.elements && Array.isArray(saved.elements)) return saved;
  } catch {
    /* ignore corrupt storage */
  }
  return null;
}

// Card state with undo history and auto-save to localStorage.
export function useCard() {
  const [card, setCardState] = useState(() => loadSaved() || cardFromTemplate(TEMPLATES[0]));
  // Ref mirror so consecutive updates compose and history is pushed exactly
  // once (state updater functions run twice in StrictMode).
  const cardRef = useRef(card);
  const history = useRef([]);
  const [canUndo, setCanUndo] = useState(false);

  const setCard = useCallback((next) => {
    cardRef.current = next;
    setCardState(next);
  }, []);

  const [photosNotSaved, setPhotosNotSaved] = useState(false);

  // Auto-save (debounced). Uploaded photos are data URLs and can exceed the
  // ~5MB quota; then we save the card without them (never a stale older copy)
  // and tell the user photos won't survive a reload.
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(card));
        setPhotosNotSaved(false);
      } catch {
        const withoutPhotos = {
          ...card,
          elements: card.elements.filter((el) => el.type !== "image"),
          ...(card.customBackground
            ? { background: getTemplate(card.templateId).background, customBackground: false }
            : {}),
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(withoutPhotos));
        } catch {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {
            /* storage unavailable */
          }
        }
        setPhotosNotSaved(true);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [card]);

  const pushHistory = useCallback((prev) => {
    if (history.current[history.current.length - 1] === prev) return;
    history.current.push(prev);
    if (history.current.length > MAX_HISTORY) history.current.shift();
    setCanUndo(true);
  }, []);

  // commit=false is used while dragging / typing so every pixel isn't an undo
  // step; call checkpoint() once at the start of such a gesture instead.
  const update = useCallback(
    (fn, { commit = true } = {}) => {
      const prev = cardRef.current;
      const next = fn(prev);
      if (next === prev) return;
      if (commit) pushHistory(prev);
      setCard(next);
    },
    [pushHistory, setCard]
  );

  const checkpoint = useCallback(() => pushHistory(cardRef.current), [pushHistory]);

  const undo = useCallback(() => {
    const prev = history.current.pop();
    if (prev) setCard(prev);
    setCanUndo(history.current.length > 0);
  }, [setCard]);

  const applyTemplate = useCallback(
    (id) =>
      update((prev) => {
        const t = getTemplate(id);
        const fresh = cardFromTemplate(t);
        // Keep the user's own words and photos when switching designs.
        const titleText = prev.elements.find((e) => e.role === "title")?.text;
        const messageText = prev.elements.find((e) => e.role === "message")?.text;
        const userEdited = prev.edited;
        fresh.elements = fresh.elements.map((el) => {
          if (!userEdited) return el;
          if (el.role === "title" && titleText != null) return { ...el, text: titleText };
          if (el.role === "message" && messageText != null) return { ...el, text: messageText };
          return el;
        });
        const photos = prev.elements.filter((e) => e.type === "image");
        fresh.elements.push(...photos);
        if (prev.customBackground) {
          fresh.background = prev.background;
          fresh.customBackground = true;
        }
        fresh.edited = userEdited;
        return fresh;
      }),
    [update]
  );

  const updateElement = useCallback(
    (id, patch, opts) =>
      update(
        (prev) => ({
          ...prev,
          edited: prev.edited || "text" in patch,
          elements: prev.elements.map((el) => (el.id === id ? { ...el, ...patch } : el)),
        }),
        opts
      ),
    [update]
  );

  const updateRole = useCallback(
    (role, patch, opts) =>
      update(
        (prev) => ({
          ...prev,
          edited: prev.edited || "text" in patch,
          elements: prev.elements.map((el) => (el.role === role ? { ...el, ...patch } : el)),
        }),
        opts
      ),
    [update]
  );

  const addElement = useCallback(
    (el) => {
      const withId = { ...el, id: newId() };
      update((prev) => ({ ...prev, elements: [...prev.elements, withId] }));
      return withId.id;
    },
    [update]
  );

  // Set title + message in ONE undo step, adding either if it was deleted.
  const applyTexts = useCallback(
    (texts, defaults) =>
      update((prev) => {
        let elements = prev.elements;
        for (const [role, text] of Object.entries(texts)) {
          if (elements.some((el) => el.role === role)) {
            elements = elements.map((el) => (el.role === role ? { ...el, text } : el));
          } else {
            elements = [...elements, { ...defaults[role], text, id: newId() }];
          }
        }
        return { ...prev, edited: true, elements };
      }),
    [update]
  );

  const removeElement = useCallback(
    (id) => update((prev) => ({ ...prev, elements: prev.elements.filter((el) => el.id !== id) })),
    [update]
  );

  const setBackground = useCallback(
    (src) =>
      update((prev) =>
        src
          ? { ...prev, background: src, customBackground: true }
          : { ...prev, background: getTemplate(prev.templateId).background, customBackground: false }
      ),
    [update]
  );

  const startOver = useCallback(
    () => update((prev) => ({ ...cardFromTemplate(getTemplate(prev.templateId)) })),
    [update]
  );

  return {
    card,
    canUndo,
    undo,
    checkpoint,
    applyTemplate,
    updateElement,
    updateRole,
    addElement,
    applyTexts,
    removeElement,
    photosNotSaved,
    setBackground,
    startOver,
  };
}
