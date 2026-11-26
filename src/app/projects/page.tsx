import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import ProjectExplorer from "@/components/ProjectExplorer";
import { getProjects } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore web design and development projects by Adhitya Ramadhan Putra and get in touch about your own website.",
};

async function Projects() {
  const projects = await getProjects();
  return <ProjectExplorer projects={projects} />;
}

export default function ProjectsPage() {
  return (
    <main id="main" className="site-container project-page" tabIndex={-1}>
      <header className="section-heading project-heading">
        <p className="eyebrow">Portfolio</p>
        <h1>All <em>projects</em></h1>
        <p>Explore my web design and development work to see what I can build for your business.</p>
      </header>
      <Suspense fallback={<p className="data-state" role="status">Loading projects…</p>}>
        <Projects />
      </Suspense>
      <div className="gallery-contact">
        <Link className="button button-primary" href="/#contact">Discuss a Project</Link>
      </div>
    </main>
  );
}
