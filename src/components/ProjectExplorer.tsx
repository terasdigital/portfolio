"use client";

import { useState } from "react";
import type { Project } from "@/lib/portfolio";
import { getProjectCategories } from "@/lib/projectCategories";
import ProjectGrid from "./ProjectGrid";

export default function ProjectExplorer({ projects }: { projects: Project[] | null }) {
  const [activeCategory, setActiveCategory] = useState("");

  if (!projects?.length) return <ProjectGrid projects={projects} />;

  const categories = getProjectCategories(projects);
  const selectedCategory = categories.includes(activeCategory) ? activeCategory : "";
  const visibleProjects = selectedCategory
    ? projects.filter(({ category }) => category?.trim() === selectedCategory)
    : projects;

  return (
    <>
      {categories.length > 0 && (
        <label className="project-filter">
          Category
          <select value={selectedCategory} onChange={(event) => setActiveCategory(event.target.value)}>
            <option value="">All Projects</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
      )}
      <p className="sr-only" role="status">{visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"} shown</p>
      <ProjectGrid projects={visibleProjects} headingLevel="h2" />
    </>
  );
}
