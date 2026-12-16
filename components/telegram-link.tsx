import { telegramUrl } from "@/lib/config";

export function TelegramLink({
  children = "Join our Telegram",
  compact = false,
  shine = false,
}: {
  children?: React.ReactNode;
  compact?: boolean;
  shine?: boolean;
}) {
  return (
    <a
      className={compact ? "telegram-link" : "button outline telegram-link"}
      href={telegramUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <TelegramIcon />
      <span className={shine ? "telegram-text-shine" : undefined}>
        {children}
      </span>
      <span className="external-arrow" aria-hidden="true">
        ↗
      </span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Monochrome Telegram brand mark. */
export function TelegramIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M21.94 4.66c.31-1.26-.48-1.83-1.31-1.46L2.27 10.28c-1.25.5-1.24 1.2-.22 1.51l4.71 1.47L17.65 6.4c.51-.31.98-.14.6.2l-8.82 7.97-.34 4.78c.5 0 .72-.23 1-.5l2.27-2.21 4.72 3.49c.87.48 1.49.23 1.7-.81l3.16-14.66Z" />
    </svg>
  );
}
