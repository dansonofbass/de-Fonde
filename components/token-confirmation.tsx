"use client";
import { useEffect, useRef } from "react";
/** Fragments stay in the browser and are removed before the confirmation POST. */
export function TokenConfirmation({
  action,
  label,
}: {
  action: (form: FormData) => Promise<void>;
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const token =
      new URLSearchParams(window.location.hash.slice(1)).get("token") || "";
    // Development Strict Mode replays effects after the fragment was removed.
    // Preserve the captured token rather than replacing it with an empty value.
    if (token && input.current) input.current.value = token;
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return (
    <form action={action} className="token-form">
      <input ref={input} type="hidden" name="token" />
      <button className="button primary">{label}</button>
    </form>
  );
}
