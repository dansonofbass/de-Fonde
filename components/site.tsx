import Link from "next/link";
import { FooterWarnings } from "./promotion";
import {
  ArrowRight,
  Coins,
  Trophy,
  ChartNoAxesCombined,
  Users,
  Layers,
  MessagesSquare,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";
import { Navigation } from "./navigation";
import { Artwork } from "./artwork";
import { NewsletterForm } from "./newsletter-form";
import { Consent } from "./consent";
import { Button } from "./ui/button";
import { discord, configured } from "@/lib/config";
import { services } from "@/content/site";
import { published } from "@/lib/content";
import { safeHttps } from "@/lib/config";
import { newsletterAllowed, newsletterMode } from "@/lib/newsletter-policy";
export const icons = {
  coins: Coins,
  trophy: Trophy,
  chart: ChartNoAxesCombined,
  users: Users,
  layers: Layers,
};
export function Logo() {
  return (
    <Link className="logo" href="/" title="de Fønde home">
      <span className="logo-mark" aria-hidden="true">
        ƒ
      </span>
      <span>de Fønde</span>
    </Link>
  );
}
export function Header() {
  return (
    <header className="header">
      <Logo />
      <Navigation />
    </header>
  );
}
export async function CommunityLink({
  kind = "community",
  children = "Join Our Community",
}: {
  kind?: keyof typeof discord;
  children?: React.ReactNode;
}) {
  const settings = await published("site_settings");
  const setting = settings.find((s) => s.slug === `discord-${kind}`);
  const url =
    safeHttps(
      typeof setting?.data.url === "string" ? setting.data.url : undefined,
      ["discord.gg", "discord.com"],
    ) || discord[kind];
  return url ? (
    <Button asChild variant="outline">
      <a href={url} rel="noopener noreferrer">
        <MessagesSquare size={19} />
        {children}
        <ArrowRight size={17} />
      </a>
    </Button>
  ) : (
    <span className="unavailable">
      <MessagesSquare size={18} />
      Community opening soon
    </span>
  );
}
export function Hero({
  title,
  description,
  home = false,
  eyebrow,
}: {
  title: string;
  description: string;
  home?: boolean;
  eyebrow?: string;
}) {
  return (
    <section className={home ? "hero home-hero" : "hero page-hero"}>
      <div className="hero-copy">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p className="hero-description">{description}</p>
        {home && (
          <div className="hero-actions">
            <Button asChild>
              <Link href="/what-we-do">
                Explore Our Benefits
                <ArrowRight size={18} />
              </Link>
            </Button>
            <CommunityLink />
          </div>
        )}
      </div>
      <Artwork />
    </section>
  );
}
export async function ServiceCards() {
  const rows = await published("services");
  return (
    <div className="service-grid">
      {services.map((s) => {
        const record = ["trading-cashbacks", "competitions-rewards"].includes(
          s.slug,
        )
          ? undefined
          : rows.find((r) => r.slug === s.slug);
        const Icon = icons[s.icon];
        return (
          <Link
            className="service-card"
            href={`/services/${s.slug}`}
            key={s.slug}
          >
            <Icon className="service-icon" size={43} strokeWidth={1.6} />
            <h3>{record?.title || s.title}</h3>
            <p>{record?.description || s.description}</p>
            <span className="card-arrow">
              <span className="sr-only">Learn more</span>
              <ArrowRight size={21} />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
export function SectionHeading({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Newsletter({ banner = false }: { banner?: boolean }) {
  const enabled =
    configured &&
    newsletterAllowed() &&
    Boolean(
      process.env.RESEND_API_KEY &&
      process.env.RATE_LIMIT_SECRET &&
      process.env.TURNSTILE_SECRET_KEY &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY &&
      process.env.NEWSLETTER_FROM_EMAIL &&
      process.env.NEXT_PUBLIC_SITE_URL,
    );
  return (
    <section className={banner ? "newsletter-banner" : "newsletter-panel"}>
      <div>
        <MailIcon />
        <h2>Stay Beyond the Markets.</h2>
        <p>
          Market insights, trading resources and community news.
          <br />A fresh perspective, straight to your inbox.
        </p>
      </div>
      <NewsletterForm enabled={enabled} />
      {enabled && newsletterMode() === "test" && (
        <p className="form-note">
          Testing release: only pre-approved test addresses are accepted. Public
          subscriptions are closed.
        </p>
      )}
    </section>
  );
}
function MailIcon() {
  return (
    <span className="newsletter-symbol" aria-hidden="true">
      ✉
    </span>
  );
}
export async function Footer() {
  const settings = await published("site_settings");
  const socials = settings.filter(
    (s) =>
      s.slug.startsWith("social-") &&
      safeHttps(typeof s.data.url === "string" ? s.data.url : undefined),
  );
  return (
    <footer>
      <div className="footer-top">
        <Logo />
        <span className="motto">Beyond Trading.</span>
        <div className="footer-support">
          <CommunityLink kind="support">Discord Support</CommunityLink>
        </div>
      </div>
      {socials.length > 0 && (
        <div className="footer-links">
          {socials.map((s) => (
            <a href={String(s.data.url)} key={s.id} rel="noopener noreferrer">
              {s.title}
            </a>
          ))}
        </div>
      )}
      <div className="footer-links">
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms & Conditions</Link>
        <Link href="/affiliate-disclosure">Affiliate Disclosure</Link>
        <Link href="/risk-disclosure">Risk Disclosure</Link>
      </div>
      <p className="disclosure">
        de Fønde is an independent affiliate and community hub. We may earn a
        commission from partner referrals at no extra cost to you. Trading
        involves risk. Capital is at risk. Past performance is not a reliable
        indicator of future results.
      </p>
      <FooterWarnings />
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} de Fønde. All rights reserved.</span>
        <Consent />
      </div>
    </footer>
  );
}
export function EmptyState({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <ShieldCheck size={30} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function InformationCards({
  items,
}: {
  items: ReadonlyArray<readonly [string, string]>;
}) {
  return (
    <div className="information-grid">
      {items.map(([title, text], i) => (
        <article className="information-card" key={title}>
          {i % 2 ? (
            <CalendarDays size={30} />
          ) : (
            <ChartNoAxesCombined size={30} />
          )}
          <h3>{title}</h3>
          <p>{text}</p>
        </article>
      ))}
    </div>
  );
}
