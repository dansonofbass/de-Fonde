"use client";
import { useEffect, useRef } from "react";

export function HeaderMetrics({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current!;
    const measure = () =>
      document.documentElement.style.setProperty(
        "--site-header-offset",
        `${element.getBoundingClientRect().bottom + window.scrollY}px`,
      );
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return (
    <div ref={ref} className="site-header-region">
      {children}
    </div>
  );
}
