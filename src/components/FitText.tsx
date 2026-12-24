import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

type Props = {
  /** starting size in CSS px */
  base: number;
  /** smallest size we shrink to */
  min?: number;
  step?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * Shrinks its own font-size until the single line fits the available width,
 * so long names / subject titles never overlap or wrap out of their box.
 */
export function FitText({ base, min = 8, step = 0.5, className = "", style, children }: Props) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;

    const fit = () => {
      let s = base;
      o.style.fontSize = `${s}px`;
      let guard = 0;
      while (i.scrollWidth > o.clientWidth + 0.5 && s > min && guard < 500) {
        s = Math.max(min, s - step);
        o.style.fontSize = `${s}px`;
        guard++;
      }
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(o);
    return () => ro.disconnect();
  }, [children, base, min, step]);

  return (
    <span
      ref={outer}
      className={`block overflow-hidden ${className}`}
      style={{ fontSize: base, lineHeight: 1.22, ...style }}
    >
      <span ref={inner} className="inline-block whitespace-nowrap" style={{ lineHeight: "inherit" }}>
        {children}
      </span>
    </span>
  );
}
