import "server-only";

export async function notifyContact(email: string) {
  const token = process.env.FONNTE_TOKEN;
  const phone = process.env.FONNTE_PHONE;

  if (!token || !phone) {
    console.warn("Contact notification skipped because Fonnte is not configured.");
    return;
  }

  const body = new FormData();
  body.set("target", phone);
  body.set("message", ["New portfolio contact", "Email: " + email].join("\n"));

  try {
    const response = await fetch("https://api.fonnte.com/send", {
      method: "POST",
      headers: { Authorization: token },
      body,
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error("Contact notification failed with HTTP status", response.status);
      return;
    }

    const result = await response.json();
    if (result?.status !== true) {
      console.error("Fonnte did not accept the contact notification.");
    }
  } catch {
    console.error("Could not complete the Fonnte contact notification request.");
  }
}
