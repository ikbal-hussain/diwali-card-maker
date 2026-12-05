import { BrowserRouter, Route, Routes, Link } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import EditorPage from "./pages/EditorPage";
import TemplatesPage from "./pages/TemplatesPage";
import AboutPage from "./pages/AboutPage";
import { useCard } from "./hooks/useCard";
import { useSeo } from "./hooks/useSeo";

function NotFound() {
  useSeo({ title: "Page not found – Diwali Card Maker", description: "This page does not exist.", path: "/404" });
  return (
    <div className="page">
      <h1>Page not found</h1>
      <Link className="btn btn-primary" to="/">
        Make a Diwali card
      </Link>
    </div>
  );
}

export default function App() {
  const cardApi = useCard();
  return (
    <BrowserRouter>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Routes>
          <Route path="/" element={<EditorPage cardApi={cardApi} />} />
          <Route path="/templates" element={<TemplatesPage onPick={cardApi.applyTemplate} />} />
          <Route path="/features" element={<AboutPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
