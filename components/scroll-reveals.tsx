"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Progressive enhancement: content is visible before JS and if it fails. */
export function ScrollReveals() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          if (reduced.matches) continue;
          const element = entry.target as HTMLElement;
          const index = Array.from(
            element.parentElement?.children || [],
          ).indexOf(element);
          const animation = element.animate(
            [
              { opacity: 0, transform: "translateY(12px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 560,
              delay: Math.min(Math.max(index, 0) * 70, 280),
              easing: "cubic-bezier(.22,.68,.3,1)",
              fill: "backwards",
            },
          );
          animations.add(animation);
          animation.finished
            .then(() => animations.delete(animation))
            .catch(() => {});
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    const cancel = () => {
      if (reduced.matches) {
        for (const animation of animations) animation.cancel();
        animations.clear();
      }
    };
    reduced.addEventListener("change", cancel);
    document
      .querySelectorAll(
        "main .section-heading,main .service-card,main .information-card,main .detail-panel,main .navy-card,main .info-panels>article,main .partner-index-card,main .newsletter-banner",
      )
      .forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", cancel);
      for (const animation of animations) animation.cancel();
    };
  }, [pathname]);
  return null;
}
