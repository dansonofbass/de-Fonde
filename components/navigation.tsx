"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LazyMotion, m, domAnimation, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import { nav } from "@/content/site";
export function Navigation() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <m.button
        whileTap={reduced ? undefined : { scale: 0.96 }}
        className="menu-toggle"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </m.button>
      <nav aria-label="Main navigation" className={open ? "nav open" : "nav"}>
        {nav.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>
    </LazyMotion>
  );
}
