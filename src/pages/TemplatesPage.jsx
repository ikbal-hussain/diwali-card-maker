import { useNavigate } from "react-router-dom";
import CardStage from "../components/CardStage";
import { TEMPLATES, cardFromTemplate } from "../data/templates";
import { useSeo } from "../hooks/useSeo";

const PREVIEWS = TEMPLATES.map((t) => ({ template: t, card: cardFromTemplate(t) }));

export default function TemplatesPage({ onPick }) {
  useSeo({
    title: "Diwali Card Templates – Free Designs to Personalise | Diwali Card Maker",
    description:
      "Browse free Diwali greeting card designs: diyas, rangoli, mandala and golden themes, in English and Hindi. Tap one to add your own wishes and photo.",
    path: "/templates",
  });
  const navigate = useNavigate();

  return (
    <div className="page">
      <h1>Diwali card designs</h1>
      <p className="lead">Tap a design to start. You can change the words, colours and stickers, and add your own photo.</p>
      <ul className="template-grid">
        {PREVIEWS.map(({ template, card }) => (
          <li key={template.id}>
            <button
              className="template-card"
              onClick={() => {
                onPick(template.id);
                navigate("/");
              }}
              aria-label={`Use the ${template.name} design`}
            >
              <CardStage card={card} interactive={false} label={`${template.name} Diwali card design`} />
              <span className="template-name">{template.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
