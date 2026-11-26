"use client";

import { useRef, useState, type FormEvent } from "react";

type Feedback = { kind: "success" | "error"; text: string };

export default function ContactForm() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>();
  const pending = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;

    pending.current = true;
    setSending(true);
    setFeedback(undefined);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      if (response.status === 201) {
        setEmail("");
        setFeedback({ kind: "success", text: "Thanks. I’ll be in touch." });
        return;
      }

      if (response.status === 400) {
        setFeedback({ kind: "error", text: "Enter a valid email address." });
        return;
      }

      showSendError();
    } catch {
      showSendError();
    } finally {
      pending.current = false;
      setSending(false);
    }
  }

  function showSendError() {
    setFeedback({
      kind: "error",
      text: "I couldn’t save your email. Please try again or reach out directly.",
    });
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label htmlFor="contact-email">Your email</label>
      <input
        id="contact-email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        maxLength={254}
        value={email}
        readOnly={sending}
        onChange={(event) => {
          setEmail(event.target.value);
          setFeedback(undefined);
        }}
        aria-describedby={feedback ? "contact-feedback" : undefined}
      />
      <button type="submit" disabled={sending} className="button button-outline">
        {sending ? "Sending…" : "Request a Reply"}
      </button>
      <p id="contact-feedback" className="form-feedback" role="status" data-kind={feedback?.kind}>
        {feedback?.text}
      </p>
    </form>
  );
}
