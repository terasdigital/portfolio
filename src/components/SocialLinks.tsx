import { GitHub, Linkedin, Mail } from "react-feather";
import { email } from "@/lib/site";

export default function SocialLinks() {
  return (
    <ul className="social-links" aria-label="Social and email links">
      <li>
        <a href="https://linkedin.com/in/adhitya-ramadhan-putra-b60a66b2"
          target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <Linkedin size={18} aria-hidden="true" />
        </a>
      </li>
      <li>
        <a href="https://github.com/terasdigital"
          target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <GitHub size={18} aria-hidden="true" />
        </a>
      </li>
      <li>
        <a href={"mailto:" + email} aria-label="Email">
          <Mail size={18} aria-hidden="true" />
        </a>
      </li>
    </ul>
  );
}
