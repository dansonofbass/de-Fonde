"use client";
import { useId, useState, useEffect, useRef } from "react";
import Link from "next/link";
import Script from "next/script";
import { Mail, ArrowRight } from "lucide-react";
declare global {
  interface Window {
    turnstile?: {
      render: (e: HTMLElement, o: Record<string, unknown>) => string;
      remove: (id: string) => void;
      reset: (id: string) => void;
    };
  }
}
export function NewsletterForm({ enabled = false }: { enabled?: boolean }) {
  const id = useId();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !ref.current || !window.turnstile) return;
    const container = ref.current;
    let mode = "";
    function renderWidget() {
      const size =
        container.getBoundingClientRect().width < 300 ? "compact" : "flexible";
      if (mode === size) return;
      mode = size;
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      setToken("");
      widgetId.current = window.turnstile!.render(container, {
        sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
        action: "newsletter",
        size,
        theme: "light",
        callback: (t: string) => setToken(t),
        "expired-callback": () => setToken(""),
      });
    }
    renderWidget();
    const observer = new ResizeObserver(renderWidget);
    observer.observe(container);
    return () => {
      observer.disconnect();
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [ready]);
  return (
    <form
      className="newsletter-form"
      aria-busy={pending}
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setMessage("");
        const data = new FormData(e.currentTarget);
        try {
          const res = await fetch("/api/newsletter", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: data.get("email"),
              consent: data.get("consent") === "on",
              resubscribe: data.get("resubscribe") === "on",
              token,
            }),
          });
          const result = await res.json();
          setMessage(result.message);
        } catch {
          setMessage("Something went wrong. Please try again later.");
        } finally {
          setPending(false);
          setToken("");
          if (widgetId.current) window.turnstile?.reset(widgetId.current);
        }
      }}
    >
      <div className="email-field">
        <Mail size={21} />
        <label className="sr-only" htmlFor={id}>
          Email address
        </label>
        <input
          id={id}
          type="email"
          name="email"
          placeholder="Enter your email for updates"
          autoComplete="email"
          required
          maxLength={254}
        />
        <button
          className="button primary"
          disabled={!enabled || pending || !token}
        >
          {pending ? "Sending…" : "Subscribe"}
          <ArrowRight size={17} />
        </button>
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" required />{" "}
        <span>
          I agree to receive the editorial newsletter. Read our{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </span>
      </label>
      <label className="consent">
        <input type="checkbox" name="resubscribe" />
        <span>
          If I previously unsubscribed, send me a new confirmation to rejoin.
        </span>
      </label>
      {enabled ? (
        <>
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
            onReady={() => setReady(true)}
          />
          <div className="newsletter-turnstile" ref={ref} />
        </>
      ) : (
        <p className="form-note">
          Subscriptions are not open yet. Please check back soon.
        </p>
      )}
      <p role="status" className="form-note">
        {message}
      </p>
    </form>
  );
}
