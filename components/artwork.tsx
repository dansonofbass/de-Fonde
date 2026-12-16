"use client";
import { useEffect, useRef } from "react";

const points = [
  [25, 275],
  [76, 253],
  [127, 266],
  [180, 208],
  [228, 229],
  [280, 173],
  [324, 196],
  [378, 137],
  [420, 155],
  [489, 84],
];
/** Decorative illustration. Pointer updates never trigger React renders. */
export function Artwork() {
  const root = useRef<HTMLDivElement>(null);
  const highlight = useRef<SVGGElement>(null);
  const crosshair = useRef<SVGLineElement>(null);
  useEffect(() => {
    const element = root.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let visible = false;
    let frame = 0;
    const reset = () => {
      element.dataset.interacting = "false";
      element.style.setProperty("--chart-x", "0px");
      element.style.setProperty("--chart-y", "0px");
      cancelAnimationFrame(frame);
    };
    const update = () => {
      element.dataset.running = String(
        visible && !document.hidden && !reduced.matches,
      );
      if (reduced.matches || document.hidden || !visible) reset();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        update();
      },
      { threshold: 0.05 },
    );
    const move = (event: PointerEvent) => {
      if (!visible || reduced.matches || !fine.matches || document.hidden)
        return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        const x = Math.min(
          489,
          Math.max(25, ((event.clientX - rect.left) / rect.width) * 520),
        );
        const index = points.findIndex((point) => point[0] >= x);
        const [x1, y1] = points[Math.max(0, index - 1)];
        const [x2, y2] = points[Math.max(1, index)];
        const y = y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
        highlight.current?.setAttribute("transform", `translate(${x} ${y})`);
        crosshair.current?.setAttribute("transform", `translate(${x} 0)`);
        element.dataset.interacting = "true";
        element.style.setProperty(
          "--chart-x",
          `${((event.clientX - rect.left) / rect.width - 0.5) * 5}px`,
        );
        element.style.setProperty(
          "--chart-y",
          `${((event.clientY - rect.top) / rect.height - 0.5) * 4}px`,
        );
      });
    };
    element.dataset.enhanced = "true";
    observer.observe(element);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <div
      className="artwork"
      aria-hidden="true"
      ref={root}
      data-running="false"
      data-interacting="false"
    >
      <svg viewBox="0 0 520 340" fill="none" className="chart-canvas">
        <rect
          x="1"
          y="1"
          width="518"
          height="338"
          rx="10"
          stroke="#C0C7D1"
          strokeOpacity=".35"
        />
        <g stroke="#C0C7D1" strokeOpacity=".13" className="chart-grid">
          {[46, 100, 154, 208, 262, 316].map((y) => (
            <path key={y} d={"M2 " + y + "H518"} />
          ))}
          {[46, 118, 190, 262, 334, 406, 478].map((x) => (
            <path key={x} d={"M" + x + " 2V338"} />
          ))}
        </g>
        <g fill="#C0C7D1" fillOpacity=".28" className="chart-bars">
          {[248, 224, 236, 198, 210, 178, 190, 144, 166, 126, 140, 100, 82].map(
            (y, i) => (
              <rect
                key={i}
                x={42 + i * 35}
                y={y}
                width="14"
                height={40 + (i % 3) * 12}
                rx="2"
                style={{ animationDelay: `${i * -1.7}s` }}
              />
            ),
          )}
        </g>
        <path
          className="chart-line"
          pathLength="1"
          d="M25 275L76 253L127 266L180 208L228 229L280 173L324 196L378 137L420 155L489 84"
          stroke="#C0C7D1"
          strokeWidth="3"
        />
        <circle className="chart-traveller" r="4" fill="#F6F5F2" />
        <circle
          className="chart-traveller chart-traveller-secondary"
          r="3"
          fill="#C0C7D1"
        />
        <line
          ref={crosshair}
          className="chart-crosshair"
          x1="0"
          x2="0"
          y1="28"
          y2="289"
          stroke="#C0C7D1"
          strokeOpacity=".25"
          strokeDasharray="3 7"
        />
        <g ref={highlight} className="chart-highlight">
          <circle r="13" fill="#3F6EA5" fillOpacity=".3" />
          <circle r="4.5" fill="#F6F5F2" />
        </g>
        <text x="28" y="320" fill="#C0C7D1" fontSize="11" letterSpacing="2">
          PERSPECTIVE · CONNECTION · TOOLS
        </text>
      </svg>
    </div>
  );
}
