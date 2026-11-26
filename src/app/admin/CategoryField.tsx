"use client";

import { useState } from "react";
import { existingCategoryPrefix, newCategoryValue } from "@/lib/projectCategories";

export default function CategoryField({
  categories,
  category,
}: {
  categories: string[];
  category?: string | null;
}) {
  const current = category?.trim();
  const [choice, setChoice] = useState(current ? existingCategoryPrefix + current : "");

  return (
    <>
      <label>
        Category
        <select name="category" required value={choice}
          onChange={(event) => setChoice(event.target.value)}>
          <option value="" disabled>Select a category</option>
          {categories.map((name) => (
            <option key={name} value={existingCategoryPrefix + name}>{name}</option>
          ))}
          <option value={newCategoryValue}>Add new category</option>
        </select>
      </label>
      {choice === newCategoryValue && (
        <label>
          New category name
          <input name="new_category" type="text" maxLength={80} required />
        </label>
      )}
    </>
  );
}
