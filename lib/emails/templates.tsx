import {
  Html,
  Head,
  Font,
  Preview,
  Body,
  Container,
  Section,
  Img,
  Text,
  Heading,
  Button,
  Link,
  Hr,
  render,
  toPlainText,
} from "react-email";
import type { ReactNode } from "react";

export const emailKinds = [
  "confirmation",
  "welcome",
  "editorial",
  "unsubscribe",
] as const;
export type EmailKind = (typeof emailKinds)[number];
export const emailBrand = {
  site: "https://www.defondes.com",
  logo: "https://www.defondes.com/images/brand/glasslogo.png",
  support: "support@defondes.com",
  telegram: "https://t.me/deFondes",
};
export const subjects: Record<EmailKind, string> = {
  confirmation: "Confirm your de Føndes subscription",
  welcome: "Welcome to de Føndes — Beyond Trading",
  editorial: "Beyond the Markets — The de Føndes Newsletter",
  unsubscribe: "Your de Føndes subscription preferences",
};
const navy = "#0B1D3A";
const silver = "#C0C7D1";
const font = "Montserrat, Arial, Helvetica, sans-serif";
export function EmailHeader() {
  return (
    <Section
      style={{
        backgroundColor: navy,
        padding: "32px 24px",
        textAlign: "center",
      }}
    >
      <Img
        src={emailBrand.logo}
        width="420"
        height="137"
        alt="de Føndes — Beyond Trading"
        style={{
          width: "100%",
          maxWidth: 420,
          height: "auto",
          margin: "0 auto",
        }}
      />
      <Text
        style={{
          color: silver,
          fontSize: 11,
          letterSpacing: 3,
          margin: "16px 0 0",
        }}
      >
        DE FØNDES · BEYOND TRADING
      </Text>
    </Section>
  );
}
export function EmailSection({ children }: { children: ReactNode }) {
  return <Section style={{ padding: "0 32px" }}>{children}</Section>;
}
export function EmailButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Button
      href={href}
      style={{
        backgroundColor: navy,
        border: `1px solid ${navy}`,
        borderRadius: 4,
        color: "#ffffff",
        padding: "16px 24px",
        fontSize: 14,
        fontWeight: 600,
        textDecoration: "none",
        textAlign: "center",
      }}
    >
      {children}
    </Button>
  );
}
export function EmailFooter({ unsubscribeUrl }: { unsubscribeUrl?: string }) {
  return (
    <Section
      style={{
        padding: "24px 32px 32px",
        backgroundColor: "#F6F5F2",
        color: "#1B212B",
        fontSize: 12,
        lineHeight: "20px",
      }}
    >
      <Text style={{ fontSize: 12 }}>de Føndes · Beyond Trading</Text>
      <Link href={emailBrand.site}>Official website</Link>
      {" · "}
      <Link href={`${emailBrand.site}/privacy`}>Privacy Policy</Link>
      <br />
      <Link href={`mailto:${emailBrand.support}`}>{emailBrand.support}</Link>
      <br />
      <Link href={emailBrand.telegram}>Telegram Channel</Link>
      {" · "}
      <Link href="https://t.me/deFondes_Support">Telegram Support</Link>
      {unsubscribeUrl && (
        <Text style={{ fontSize: 12 }}>
          <Link href={unsubscribeUrl}>Unsubscribe or cancel your request</Link>
        </Text>
      )}
    </Section>
  );
}
export function EmailLayout({
  preview,
  children,
  unsubscribeUrl,
}: {
  preview: string;
  children: ReactNode;
  unsubscribeUrl?: string;
}) {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <Font
          fontFamily="Montserrat"
          fallbackFontFamily="Arial"
          webFont={{
            url: `${emailBrand.site}/fonts/montserrat-latin-variable.woff2`,
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Preview>{preview}</Preview>
      <Body
        lang="en"
        dir="ltr"
        style={{
          margin: 0,
          padding: "24px 8px",
          backgroundColor: "#F6F5F2",
          fontFamily: font,
          color: "#1B212B",
        }}
      >
        <Container
          style={{
            width: "100%",
            maxWidth: 600,
            margin: "0 auto",
            backgroundColor: "#ffffff",
            border: `1px solid ${silver}`,
          }}
        >
          <EmailHeader />
          <Section
            style={{ padding: "32px 0", fontSize: 15, lineHeight: "25px" }}
          >
            {children}
          </Section>
          <EmailSection>
            <Hr style={{ borderColor: silver }} />
            <Img
              src={emailBrand.logo}
              width="180"
              height="59"
              alt="de Føndes — Beyond Trading"
              style={{
                height: "auto",
                backgroundColor: navy,
                padding: 12,
                margin: "20px 0",
              }}
            />
          </EmailSection>
          <EmailFooter unsubscribeUrl={unsubscribeUrl} />
        </Container>
      </Body>
    </Html>
  );
}
export function BrandedEmail({
  kind,
  confirmationUrl,
  unsubscribeUrl,
}: {
  kind: EmailKind;
  confirmationUrl?: string;
  unsubscribeUrl?: string;
}) {
  const preview =
    kind === "confirmation"
      ? "One more step to join the de Føndes community."
      : subjects[kind];
  return (
    <EmailLayout preview={preview} unsubscribeUrl={unsubscribeUrl}>
      <EmailSection>
        <Text
          style={{
            color: "#3F6EA5",
            fontSize: 11,
            letterSpacing: 2,
            fontWeight: 600,
            margin: "0 0 16px",
          }}
        >
          {kind === "editorial"
            ? "EDITORIAL PREVIEW · SAMPLE CONTENT"
            : "YOUR DE FØNDES COMMUNITY"}
        </Text>
        <Heading
          as="h1"
          style={{
            color: navy,
            fontFamily: font,
            fontSize: 28,
            lineHeight: "36px",
            fontWeight: 600,
            margin: "0 0 24px",
          }}
        >
          {kind === "confirmation"
            ? "Welcome to de Føndes."
            : kind === "welcome"
              ? "You're officially part of de Føndes."
              : kind === "editorial"
                ? "A fresh perspective on trading."
                : "You've been unsubscribed."}
        </Heading>
        {kind === "confirmation" && (
          <>
            <Text>
              You&apos;re one step closer to a more connected trading
              experience.
            </Text>
            <Text>
              Confirm your subscription to receive market insights, educational
              resources and community updates directly in your inbox.
            </Text>
            <EmailButton href={confirmationUrl!}>
              Confirm Subscription
            </EmailButton>
            <Text style={{ fontSize: 12, color: "#3F6EA5" }}>
              This confirmation link expires in 24 hours. Open it and confirm
              your choice on our website.
            </Text>
            <Text style={{ fontSize: 12 }}>
              If the button does not work, open this link:
              <br />
              <Link
                href={confirmationUrl!}
                style={{ overflowWrap: "anywhere" }}
              >
                {confirmationUrl}
              </Link>
            </Text>
            <Text style={{ fontSize: 12 }}>
              If you did not request this subscription, you can safely ignore
              this email.
            </Text>
          </>
        )}
        {kind === "welcome" && (
          <>
            <Text>Thank you for joining our community.</Text>
            <Text>
              At de Føndes, we believe in informed decisions, meaningful
              connections and a better way to experience trading.
            </Text>
            <Text>
              Stay connected with educational market insights, trading resources
              and community updates.
            </Text>
            <Text>We&apos;re glad to have you with us.</Text>
            <EmailButton href={emailBrand.site}>Explore de Føndes</EmailButton>
            <Text>
              <Link href={emailBrand.telegram}>
                Join our Telegram Channel →
              </Link>
            </Text>
          </>
        )}
        {kind === "editorial" && (
          <>
            <Text>
              Welcome to the de Føndes newsletter. Discover useful insights,
              educational resources and updates from our growing trading
              community.
            </Text>
            {[
              [
                "Market Perspective",
                "Understanding market conditions and maintaining a disciplined trading approach are essential parts of developing a consistent strategy.",
              ],
              [
                "Trading Resources",
                "Explore educational tools and resources designed to support independent research and informed decision-making.",
              ],
              [
                "Community Update",
                "Stay connected with the de Føndes community through our official Telegram channel.",
              ],
            ].map(([title, body]) => (
              <Section
                key={title}
                style={{
                  borderTop: `1px solid ${silver}`,
                  paddingTop: 16,
                  marginTop: 24,
                }}
              >
                <Heading as="h2" style={{ fontSize: 18, color: navy }}>
                  {title}
                </Heading>
                <Text>{body}</Text>
              </Section>
            ))}
            <EmailButton href={emailBrand.site}>Discover More</EmailButton>
            <Text style={{ fontSize: 12 }}>
              Sample content for preview and controlled testing; this is not
              current market research. Educational information only, not
              investment advice or a recommendation. Trading involves risk.
              Capital is at risk.
            </Text>
          </>
        )}
        {kind === "unsubscribe" && (
          <>
            <Text>
              Your email preferences have been updated. You will no longer
              receive the de Føndes newsletter.
            </Text>
            <Text>Thank you for being part of our community.</Text>
            <EmailButton href={emailBrand.site}>Visit de Føndes</EmailButton>
          </>
        )}
      </EmailSection>
    </EmailLayout>
  );
}
export async function renderEmail(
  kind: EmailKind,
  links: { confirmationUrl?: string; unsubscribeUrl?: string } = {},
) {
  for (const value of Object.values(links)) {
    const u = new URL(value);
    if (
      u.protocol !== "https:" &&
      !(
        u.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(u.hostname)
      )
    )
      throw new Error("Unsafe email URL");
  }
  if (kind === "confirmation" && !links.confirmationUrl)
    throw new Error("Confirmation URL required");
  if (
    ["confirmation", "welcome", "editorial"].includes(kind) &&
    !links.unsubscribeUrl
  )
    throw new Error("Unsubscribe URL required");
  const html = await render(<BrandedEmail kind={kind} {...links} />);
  return { subject: subjects[kind], html, text: toPlainText(html) };
}
