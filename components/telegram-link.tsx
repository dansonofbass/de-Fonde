import { telegramUrl } from "@/lib/config";

export function TelegramLink({
  children = "Join our Telegram",
  compact = false,
}: {
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <a
      className={compact ? "telegram-link" : "button outline telegram-link"}
      href={telegramUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m22 2-7 20-4-9-9-4 20-7Z" />
        <path d="M22 2 11 13" />
      </svg>
      <span>{children}</span>
      <span className="external-arrow" aria-hidden="true">
        ↗
      </span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
