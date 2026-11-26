import { after } from "next/server";
import { notifyContact } from "@/lib/fonnte";
import { createSupabaseClient } from "@/lib/supabaseClient";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const value = body && typeof body === "object" && "email" in body ? body.email : null;
  const email = typeof value === "string" ? value.trim() : "";

  if (email.length > 254 || !emailPattern.test(email)) {
    return Response.json({ message: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const { error } = await createSupabaseClient()
      .from("contacts")
      .insert({ email })
      .abortSignal(AbortSignal.timeout(8000));

    if (error) throw error;
  } catch {
    console.error("Could not save a portfolio contact.");
    return Response.json(
      { message: "I couldn’t save your email. Please try again or reach out directly." },
      { status: 503 },
    );
  }

  after(() => notifyContact(email));
  return Response.json({ ok: true }, { status: 201 });
}
