import { MessagesSquare, Phone } from "lucide-react";
import { discord, businessPhone } from "@/lib/config";
import { published } from "@/lib/content";
import { safeHttps } from "@/lib/config";
import { TelegramLink } from "./telegram-link";

export async function FooterCommunications() {
  const setting = (await published("site_settings")).find(
    (s) => s.slug === "discord-community",
  );
  const url =
    safeHttps(
      typeof setting?.data.url === "string" ? setting.data.url : undefined,
      ["discord.gg", "discord.com"],
    ) || discord.community;
  return (
    <nav className="footer-communications" aria-label="Communication links">
      <TelegramLink compact>Telegram</TelegramLink>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Discord (opens in a new tab)"
        >
          <MessagesSquare size={18} />
          <span>Discord</span>
        </a>
      ) : (
        <span className="communication-unconfigured">
          <MessagesSquare size={18} />
          <span>
            Discord <small>Not configured</small>
          </span>
        </span>
      )}
      {businessPhone ? (
        <a href={`tel:${businessPhone}`}>
          <Phone size={18} />
          <span>
            Phone<small>{businessPhone}</small>
          </span>
        </a>
      ) : (
        <span className="communication-unconfigured">
          <Phone size={18} />
          <span>
            Phone <small>Number pending</small>
          </span>
        </span>
      )}
    </nav>
  );
}
