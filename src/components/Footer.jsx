import { Link } from "react-router-dom";
import { FaLinkedinIn, FaInstagram, FaTwitter, FaGithub } from "react-icons/fa";

const SOCIAL = [
  ["https://github.com/ikbal-hussain", FaGithub, "GitHub"],
  ["https://www.linkedin.com/in/ikbal-hussain-web-developer", FaLinkedinIn, "LinkedIn"],
  ["https://instagram.com/real_ikbal_hussain", FaInstagram, "Instagram"],
  ["https://twitter.com/ikbalhssn", FaTwitter, "Twitter"],
];

export default function Footer() {
  return (
    <footer className="footer">
      <nav aria-label="Footer" className="footer-links">
        <Link to="/">Make a card</Link>
        <Link to="/templates">Diwali card designs</Link>
        <Link to="/features">Features &amp; FAQ</Link>
      </nav>
      <div className="footer-social">
        {SOCIAL.map(([href, Icon, label]) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
            <Icon />
          </a>
        ))}
      </div>
      <p>
        © {new Date().getFullYear()} Diwali Card Maker · Made with ❤️ by Ikbal Hussain
      </p>
    </footer>
  );
}
