"use server";

import { revalidatePath } from "next/cache";
import { getImageUrl } from "@/lib/httpUrl";
import { getAdminAccess } from "./access";
import { field, parsePortfolioId } from "./formFields";

export async function saveTestimonial(form: FormData) {
  const access = await getAdminAccess();
  if (access.status !== "authorized") {
    return { ok: false, message: "Sign in with a portfolio administrator account." };
  }

  const rawId = field(form, "id");
  const id = parsePortfolioId(rawId);
  const name = field(form, "name");
  const role = field(form, "role");
  const feedback = field(form, "feedback");
  const avatarInput = field(form, "avatar_url");
  const avatarUrl = getImageUrl(avatarInput);
  const projectChoice = field(form, "project_id");
  const projectId = parsePortfolioId(projectChoice);

  if ((rawId && !id) || !name || name.length > 120 || role.length > 120 || !feedback || feedback.length > 1000) {
    return { ok: false, message: "Enter a client name and quote. Keep the name and role within 120 characters and the quote within 1,000 characters." };
  }
  if (avatarInput && !avatarUrl) {
    return { ok: false, message: "Enter an HTTP(S) photo URL or an image path starting with /." };
  }
  if (projectChoice && !projectId) {
    return { ok: false, message: "Choose a valid project." };
  }

  const values = {
    name, role: role || null, feedback, avatar_url: avatarUrl,
    ...(form.has("project_id") ? { project_id: projectId } : {}),
  };

  const table = access.supabase.from("testimonials");
  const query = id
    ? table.update(values).eq("id", id).is("sample_key", null)
    : table.insert(values);
  const { data, error } = await query.select("id, published_at").maybeSingle()
    .overrideTypes<{ id: number; published_at: string | null }, { merge: false }>();

  if (error?.code === "23503") return { ok: false, message: "That project is no longer available. Refresh the page and choose again." };
  if (error || !data) return { ok: false, message: "Could not save the testimonial. Please try again." };

  if (data.published_at !== null) revalidatePath("/", "layout");
  return { ok: true, message: id ? "Testimonial updated." : "Draft saved." };
}

async function setPublication(form: FormData, publish: boolean) {
  const access = await getAdminAccess();
  if (access.status !== "authorized") {
    return { ok: false, message: "Sign in with a portfolio administrator account." };
  }

  const id = parsePortfolioId(field(form, "id"));
  if (!id) return { ok: false, message: "Choose a valid testimonial." };
  if (publish && form.get("permission") !== "on") {
    return { ok: false, message: "Confirm that you have the client’s permission to publish this quote." };
  }

  const update = access.supabase.from("testimonials")
    .update({ published_at: publish ? new Date().toISOString() : null })
    .eq("id", id).is("sample_key", null);
  const query = publish ? update.is("published_at", null) : update.not("published_at", "is", null);
  const { data, error } = await query.select("id").maybeSingle();

  if (error || !data) return { ok: false, message: "Could not change the publication status. Refresh the list and try again." };

  revalidatePath("/", "layout");
  return { ok: true, message: publish ? "Testimonial published." : "Testimonial moved to drafts." };
}

export async function publishTestimonial(form: FormData) {
  return setPublication(form, true);
}

export async function unpublishTestimonial(form: FormData) {
  return setPublication(form, false);
}

export async function deleteTestimonial(form: FormData) {
  const access = await getAdminAccess();
  if (access.status !== "authorized") {
    return { ok: false, message: "Sign in with a portfolio administrator account." };
  }

  const id = parsePortfolioId(field(form, "id"));
  if (!id) return { ok: false, message: "Choose a valid testimonial." };

  const { data, error } = await access.supabase.from("testimonials")
    .delete().eq("id", id).select("published_at").maybeSingle()
    .overrideTypes<{ published_at: string | null }, { merge: false }>();
  if (error || !data) return { ok: false, message: "Could not delete the testimonial. Please try again." };

  if (data.published_at !== null) revalidatePath("/", "layout");
  return { ok: true, message: "Testimonial deleted." };
}
