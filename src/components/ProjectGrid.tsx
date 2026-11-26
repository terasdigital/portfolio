import type { Project } from "@/lib/portfolio";
import ProjectCard from "./projectcard";

export default function ProjectGrid({
  projects,
  headingLevel = "h3",
}: {
  projects: Project[] | null;
  headingLevel?: "h2" | "h3";
}) {
  if (!projects) {
    return <p className="data-state">Projects are temporarily unavailable. Please check back later.</p>;
  }

  if (!projects.length) {
    return <p className="data-state">No projects have been published yet.</p>;
  }

  return (
    <ul className="project-grid">
      {projects.map((project) => (
        <li key={project.id}><ProjectCard {...project} headingLevel={headingLevel} /></li>
      ))}
    </ul>
  );
}
