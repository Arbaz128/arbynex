"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders `children` only once the placeholder is within `margin` of the
 * viewport, so heavy client islands (calculator, chat, Cal.com) stay out of
 * the initial bundle. The placeholder reserves height to avoid layout shift.
 */
export function NearViewport({
  children,
  placeholder,
  margin = "400px",
  minHeight,
}: {
  children: ReactNode;
  placeholder?: ReactNode;
  margin?: string;
  minHeight?: number | string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    const onFocus = () => setShow(true);
    window.addEventListener("arbynex:focus-live-agent", onFocus);
    return () => {
      io.disconnect();
      window.removeEventListener("arbynex:focus-live-agent", onFocus);
    };
  }, [margin]);

  return (
    <div ref={ref} style={{ minHeight }}>
      {show ? children : placeholder}
    </div>
  );
}
