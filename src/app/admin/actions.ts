"use server";

import { revalidatePath } from "next/cache";
import { getHttpUrl } from "@/lib/httpUrl";
import { existingCategoryPrefix, newCategoryValue } from "@/lib/projectCategories";
import { createSupabaseSessionClient } from "@/lib/supabaseSession";
import { getAdminAccess, projectFields, type AdminClient, type AdminProject } from "./access";
import { field, parsePortfolioId } from "./formFields";

type ActionResult = { ok: boolean; message: string };

const bucket = "portfolio-images";
const maxImageSize = 4 * 1024 * 1024;
const mimeExtensions: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function validProjectImage(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  switch (file.type) {
    case "image/jpeg":
      return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    case "image/png":
      return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte);
    case "image/webp":
      return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
        && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
    default:
      return false;
  }
}

async function removeUnusedImage(supabase: AdminClient, path: string) {
  try {
    const { data, error } = await supabase.from("projects").select("id").eq("image_path", path).limit(1);
    if (error || !data) throw error;

    if (data.length === 0) {
      const { error: storageError } = await supabase.storage.from(bucket).remove([path]);
      if (storageError) throw storageError;
    }
  } catch {
    console.warn("Could not clean up an unused portfolio image.");
  }
}

function refreshProjectPages() {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/projects");
}

export async function signIn(form: FormData): Promise<ActionResult> {
  const supabase = await createSupabaseSessionClient();
  if (!supabase) return { ok: false, message: "Supabase is not configured." };

  const email = field(form, "email");
  const password = form.get("password");
  if (!email || email.length > 254 || typeof password !== "string" || !password || password.length > 1024) {
    return { ok: false, message: "Enter your email and password." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: "Could not sign in. Check your email and password and try again." };

  revalidatePath("/admin");
  return { ok: true, message: "Signed in." };
}

export async function signOut(): Promise<ActionResult> {
  const supabase = await createSupabaseSessionClient();
  if (supabase) {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) return { ok: false, message: "Could not sign out. Please try again." };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Signed out." };
}

export async function saveProject(form: FormData): Promise<ActionResult> {
  const access = await getAdminAccess();
  if (access.status !== "authorized") {
    return { ok: false, message: "Sign in with a portfolio administrator account." };
  }

  const { supabase } = access;
  const rawId = field(form, "id");
  const id = parsePortfolioId(rawId);
  const title = field(form, "title");
  const categoryChoice = field(form, "category");
  const category = categoryChoice === newCategoryValue
    ? field(form, "new_category")
    : categoryChoice.slice(existingCategoryPrefix.length).trim();
  const rawDemo = form.get("demo_url");
  const demoInput = typeof rawDemo === "string" ? rawDemo.trim() : "";
  const demoUrl = getHttpUrl(demoInput);
  const upload = form.get("image");
  const file = upload instanceof File && upload.size > 0 ? upload : null;

  const validCategoryChoice = categoryChoice === newCategoryValue
    || categoryChoice.startsWith(existingCategoryPrefix);
  if ((rawId && !id) || !title || title.length > 120 || !validCategoryChoice || !category || category.length > 80) {
    return { ok: false, message: "Enter a title up to 120 characters and category up to 80 characters." };
  }

  if (rawDemo !== null && (typeof rawDemo !== "string" || (demoInput && !demoUrl))) {
    return { ok: false, message: "Enter a complete demo URL starting with https:// or http://." };
  }

  if (!id && !file) {
    return { ok: false, message: "Choose an image for the new project." };
  }

  if (file && (file.size > maxImageSize || !await validProjectImage(file))) {
    return { ok: false, message: "Choose a JPEG, PNG, or WebP image up to 4 MB." };
  }

  let current: AdminProject | null = null;
  if (id) {
    const { data, error } = await supabase.from("projects")
      .select(projectFields).eq("id", id).maybeSingle().overrideTypes<AdminProject, { merge: false }>();
    if (error || !data) return { ok: false, message: "Could not find the project. Refresh the list and try again." };
    current = data;
  }

  const values: {
    title: string;
    category: string;
    demo_url?: string | null;
    image_url?: string;
    image_path?: string;
  } = { title, category };
  if (rawDemo !== null) values.demo_url = demoUrl;
  if (file) {
    const path = crypto.randomUUID() + "." + mimeExtensions[file.type];
    const storage = supabase.storage.from(bucket);
    const { error } = await storage.upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (error) {
      console.warn("Could not upload the portfolio image.");
      return { ok: false, message: "Could not upload the image. Please try again." };
    }

    values.image_url = storage.getPublicUrl(path).data.publicUrl;
    values.image_path = path;
  }

  let query = id
    ? supabase.from("projects").update(values).eq("id", id)
    : supabase.from("projects").insert(values);

  if (current && file) {
    query = current.image_path === null
      ? query.is("image_path", null)
      : query.eq("image_path", current.image_path);
  }

  const { data, error } = await query.select("id").maybeSingle();

  if (error || !data) {
    if (values.image_path) await removeUnusedImage(supabase, values.image_path);
    return { ok: false, message: "Could not save the project. Refresh the list and try again." };
  }

  if (current?.image_path && file) await removeUnusedImage(supabase, current.image_path);
  refreshProjectPages();
  return { ok: true, message: id ? "Project updated." : "Project published." };
}

export async function deleteProject(form: FormData): Promise<ActionResult> {
  const access = await getAdminAccess();
  if (access.status !== "authorized") {
    return { ok: false, message: "Sign in with a portfolio administrator account." };
  }

  const id = parsePortfolioId(field(form, "id"));
  if (!id) return { ok: false, message: "Choose a valid project." };

  const { supabase } = access;
  const { data, error } = await supabase.from("projects")
    .delete().eq("id", id).select("image_path").maybeSingle()
    .overrideTypes<{ image_path: string | null }, { merge: false }>();

  if (error || !data) return { ok: false, message: "Could not delete the project. Refresh the list and try again." };

  if (data.image_path) await removeUnusedImage(supabase, data.image_path);
  refreshProjectPages();
  return { ok: true, message: "Project deleted." };
}
