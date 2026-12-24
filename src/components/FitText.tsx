
import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

type Props = {
  base: number;
  min?: number;
  step?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function FitText({
  base,
  min = 8,
  step = 0.5,
  className = "",
  style,
  children,
}: Props) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;

    if (!o || !i) return;

    let ro: ResizeObserver | undefined;

    const fit = () => {
      let s = base;

      o.style.fontSize = `${s}px`;

      let guard = 0;

      while (
        i.scrollWidth > o.clientWidth + 0.5 &&
        s > min &&
        guard < 500
      ) {
        s = Math.max(min, s - step);
        o.style.fontSize = `${s}px`;
        guard++;
      }
    };

    const initialize = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      fit();

      ro = new ResizeObserver(fit);
      ro.observe(o);
    };

    void initialize();

    return () => ro?.disconnect();
  }, [children, base, min, step]);

  return (
    <span
      ref={outer}
      className={`block w-full ${className}`}
      style={{
        fontSize: base,
        lineHeight: 1.4,
        overflow: "visible",
        ...style,
      }}
    >
      <span
        ref={inner}
        className="inline-block whitespace-nowrap"
        style={{
          lineHeight: 1.4,
          paddingTop: "0.04em",
          paddingBottom: "0.04em",
          verticalAlign: "middle",
        }}
      >
        {children}
      </span>
    </span>
  );
}
