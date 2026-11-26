export const newCategoryValue = "new";
export const existingCategoryPrefix = "existing:";

export function getProjectCategories(projects: readonly { category: string | null }[]) {
  const categories = projects.flatMap(({ category }) => {
    const name = category?.trim();
    return name ? [name] : [];
  });

  return [...new Set(categories)].sort((a, b) => a.localeCompare(b, "en"));
}
