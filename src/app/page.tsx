import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Code, Globe, Layout, Zap } from "react-feather";
import ContactSection from "@/components/ContactSection";
import ProjectGrid from "@/components/ProjectGrid";
import SocialLinks from "@/components/SocialLinks";
import Testimonials from "@/components/Testimonials";
import { getProjects } from "@/lib/portfolio";
import { name } from "@/lib/site";
import portrait from "../../public/foto-porto4.png";

const services = [
  { Icon: Layout, title: "Landing Pages", description: "Give a new product, service, or campaign a focused page that makes the next step clear to visitors." },
  { Icon: Globe, title: "Business Websites", description: "Show what your business offers and make it easy for interested customers to get in touch." },
  { Icon: Code, title: "Web Apps & Integrations", description: "Build custom forms, dashboards, and interfaces that work with your existing tools and data." },
  { Icon: Zap, title: "Website Improvements", description: "Refresh an existing site with clearer navigation, better mobile layouts, or faster load times." },
];

async function RecentProjects() {
  const projects = await getProjects(3);
  return <ProjectGrid projects={projects} />;
}

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="site-container hero" aria-labelledby="intro-title">
        <div className="hero-copy">
          <p className="eyebrow hero-name">{name}</p>
          <h1 id="intro-title">Websites for <em>your business</em></h1>
          <p className="hero-description">
            I’m a freelance web developer. I build landing pages, business websites, and web apps for small businesses and independent teams.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#contact">Discuss a Project</a>
            <a className="button button-outline" href="#projects">View My Work</a>
          </div>
          <SocialLinks />
        </div>
        <figure className="portrait-panel">
          <Image
            src={portrait}
            alt={name}
            priority
            sizes="(max-width: 24rem) 76vw, (max-width: 40rem) 296px, (max-width: 56rem) 37vw, 360px"
          />
        </figure>
      </section>

      <section id="services" className="site-container section services-section" aria-labelledby="services-title">
        <div className="section-heading">
          <p className="eyebrow">Services</p>
          <h2 id="services-title">What I can <em>build for you</em></h2>
        </div>
        <ul className="services-list">
          {services.map(({ Icon, title, description }) => (
            <li key={title}>
              <Icon size={22} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="projects" className="section work-section" aria-labelledby="work-title">
        <div className="site-container">
          <div className="section-heading section-heading-with-action">
            <div>
              <p className="eyebrow">Portfolio</p>
              <h2 id="work-title">Recent <em>projects</em></h2>
            </div>
            <Link className="button button-outline" href="/projects">All Projects</Link>
          </div>
          <Suspense fallback={<p className="data-state" role="status">Loading projects…</p>}>
            <RecentProjects />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>

      <ContactSection />
    </main>
  );
}
