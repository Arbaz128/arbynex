"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cta } from "@/content/site";
import { track, captureFirstTouch } from "@/lib/analytics";
import { buttonClass } from "./ui";

/**
 * Mobile-only bottom bar. Appears once the page's [data-hero] has scrolled out,
 * hides while any [data-hide-sticky] element (final CTA, footer) is in view.
 * Space is reserved by the body padding so nothing shifts.
 */
export function StickyCta() {
  const [pastHero, setPastHero] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    captureFirstTouch();
  }, []);

  useEffect(() => {
    // Pages without a hero use the header as the "scrolled past" marker.
    const hero = document.querySelector("[data-hero]") ?? document.querySelector("header");
    const hiders = Array.from(document.querySelectorAll("[data-hide-sticky]"));
    const inView = new Set<Element>();

    const heroIo = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting));
    if (hero) heroIo.observe(hero);

    const hideIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      setBlocked(inView.size > 0);
    });
    hiders.forEach((h) => hideIo.observe(h));
    return () => {
      heroIo.disconnect();
      hideIo.disconnect();
    };
  }, [pathname]);

  if (pathname === "/audit") return null;
  const show = pastHero && !blocked;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-canvas/95 px-4 py-3 transition-transform duration-200 ease-[var(--ease-brand)] md:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
      aria-hidden={!show}
      inert={!show}
    >
      <Link
        href="/audit"
        onClick={() => track("cta_audit_click", { location: "sticky_mobile" })}
        className={buttonClass("primary") + " w-full"}
      >
        {cta.auditShort}
      </Link>
    </div>
  );
}
