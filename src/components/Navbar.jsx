import { Link, NavLink } from "react-router-dom";
import logo from "../assets/logo-64.png";

export default function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="brand" aria-label="Diwali Card Maker home">
        <img src={logo} alt="" width="32" height="32" />
        <span className="brand-long">Diwali Card Maker</span>
        <span className="brand-short">Diwali Cards</span>
      </Link>
      <nav aria-label="Main">
        <NavLink to="/" end>
          Create
        </NavLink>
        <NavLink to="/templates">Designs</NavLink>
        <NavLink to="/features">About</NavLink>
      </nav>
    </header>
  );
}
