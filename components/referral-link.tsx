"use client";
import copy from "@/content/notices.json";
import Link from "next/link";
export function ReferralLink({
  href,
  slug,
  children,
  className = "button primary",
}: {
  href: string;
  slug: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <><p className="disclosure">{copy.partner} <Link href="/affiliate-disclosure">Affiliate Disclosure</Link></p><a
      className={className}
      href={href}
      rel="sponsored noopener noreferrer"
      onClick={() => {
        try {
          if (localStorage.getItem("referral-consent") === "yes")
            fetch("/api/referrals", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ slug }),
              keepalive: true,
            }).catch(() => {});
        } catch {
          /* Navigation remains available when storage is blocked. */
        }
      }}
    >
      {children}
    </a></>
  );
}
