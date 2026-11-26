import { Mail, MessageCircle } from "react-feather";
import { email, whatsappUrl } from "@/lib/site";
import ContactForm from "./ContactForm";

export default function ContactSection() {
  return (
    <section id="contact" className="site-container section contact-section" aria-labelledby="contact-title">
      <div className="contact-panel">
        <div className="section-heading">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">Tell me about <em>your project</em></h2>
          <p>Share what you’d like to build and when you’d like to launch. Message me directly or leave your email for a reply.</p>
          <ul className="contact-links">
            <li><a className="button button-primary" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} aria-hidden="true" /> Chat on WhatsApp
            </a></li>
            <li><a href={"mailto:" + email}><Mail size={18} aria-hidden="true" /> Email Me</a></li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
