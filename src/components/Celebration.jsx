import { useEffect, useMemo, useState } from "react";

const COLORS = ["#FFD86B", "#FF9933", "#FF4D6D", "#FFFFFF", "#B388FF"];

// A short burst of sparkles over the card after sharing / saving.
// Respects prefers-reduced-motion via CSS.
export default function Celebration({ trigger }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!trigger) return;
    setActive(true);
    const t = setTimeout(() => setActive(false), 1600);
    return () => clearTimeout(t);
  }, [trigger]);

  const sparks = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const dist = 90 + ((i * 37) % 70);
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          color: COLORS[i % COLORS.length],
          delay: (i % 4) * 60,
        };
      }),
    []
  );

  if (!active) return null;
  return (
    <div className="celebration" aria-hidden key={trigger}>
      {sparks.map((s, i) => (
        <span
          key={i}
          className="spark"
          style={{ "--dx": `${s.dx}px`, "--dy": `${s.dy}px`, background: s.color, animationDelay: `${s.delay}ms` }}
        />
      ))}
    </div>
  );
}
