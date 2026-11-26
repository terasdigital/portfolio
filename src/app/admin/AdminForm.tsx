"use client";

import { Fragment, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type Result = { ok: boolean; message: string };

export default function AdminForm({
  action,
  children,
  label,
  confirm,
  resetOnSuccess = false,
  refreshOnSuccess = false,
}: {
  action: (data: FormData) => Promise<Result>;
  children?: ReactNode;
  label: string;
  confirm?: string;
  resetOnSuccess?: boolean;
  refreshOnSuccess?: boolean;
}) {
  const router = useRouter();
  const inProgress = useRef(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result>();
  const [resetVersion, setResetVersion] = useState(0);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inProgress.current || (confirm && !window.confirm(confirm))) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    inProgress.current = true;
    setPending(true);
    setResult(undefined);

    try {
      const response = await action(data);
      if (response.ok) {
        if (resetOnSuccess) setResetVersion((version) => version + 1);
        if (refreshOnSuccess) router.refresh();
      }
      setResult(response);
    } catch {
      setResult({ ok: false, message: "Request failed. Please try again." });
    } finally {
      inProgress.current = false;
      setPending(false);
    }
  }

  return (
    <form className="admin-form" method="post" onSubmit={submit}>
      <fieldset disabled={pending}>
        <Fragment key={resetVersion}>{children}</Fragment>
        <button className={confirm ? "button button-outline" : "button button-primary"} type="submit">
          {pending ? "Working…" : label}
        </button>
      </fieldset>
      <p className="form-feedback" data-kind={result?.ok === false ? "error" : undefined} role="status">
        {result?.message}
      </p>
    </form>
  );
}
