import { Mail } from "lucide-react";
import { telegramSupportUrl, communicationEmail } from "@/lib/config";
import { TelegramLink, TelegramIcon } from "./telegram-link";

function DiscordIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52l-.6 1.23a18.3 18.3 0 0 0-5.43 0l-.62-1.23a19.7 19.7 0 0 0-4.89 1.52C.8 8.96-.04 13.44.38 17.86a19.9 19.9 0 0 0 6 3.04l1.23-2.03a12.9 12.9 0 0 1-1.94-.94l.47-.36a14.2 14.2 0 0 0 11.72 0l.47.36c-.62.37-1.27.68-1.95.94l1.23 2.03a19.8 19.8 0 0 0 6-3.04c.5-5.12-.85-9.56-3.29-13.49ZM8.02 15.14c-1.17 0-2.13-1.08-2.13-2.4s.94-2.41 2.13-2.41c1.2 0 2.15 1.09 2.13 2.41 0 1.32-.94 2.4-2.13 2.4Zm7.96 0c-1.17 0-2.13-1.08-2.13-2.4s.94-2.41 2.13-2.41c1.2 0 2.15 1.09 2.13 2.41 0 1.32-.93 2.4-2.13 2.4Z" />
    </svg>
  );
}

export function FooterCommunications() {
  return (
    <nav className="footer-communications" aria-label="Communication links">
      <TelegramLink compact>Telegram Channel</TelegramLink>
      {telegramSupportUrl ? (
        <a href={telegramSupportUrl} target="_blank" rel="noopener noreferrer">
          <TelegramIcon />
          <span>
            Telegram Support
            <span className="sr-only"> (opens in a new tab)</span>
          </span>
        </a>
      ) : (
        <span
          className="communication-unconfigured"
          role="link"
          aria-disabled="true"
          aria-label="Telegram Support — unavailable until the official destination is configured"
        >
          <TelegramIcon />
          <span>
            Telegram Support<small>Unavailable</small>
          </span>
        </span>
      )}
      <a href={`mailto:${communicationEmail}`}>
        <Mail size={18} />
        <span className="communication-email">{communicationEmail}</span>
      </a>
      <span
        className="communication-unconfigured"
        role="link"
        aria-disabled="true"
      >
        <DiscordIcon />
        <span>
          Discord <small>— Coming soon</small>
        </span>
      </span>
    </nav>
  );
}
