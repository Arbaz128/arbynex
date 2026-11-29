"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { agents } from "@/content/agents";
import { cta, nav } from "@/content/site";
import { AgentIcon } from "./AgentIcon";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeControls";
import { buttonClass } from "./ui";
import { track } from "@/lib/analytics";

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [agentsOpen, setAgentsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setAgentsOpen(false);
  }
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  // Dropdown: close on Esc or outside click, return focus to the trigger.
  useEffect(() => {
    if (!agentsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAgentsOpen(false);
        dropdownRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setAgentsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [agentsOpen]);

  const openSheet = () => dialogRef.current?.showModal();
  const closeSheet = () => {
    dialogRef.current?.close();
    menuBtnRef.current?.focus();
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-150 ${
        scrolled ? "border-b border-line bg-canvas" : "border-b border-transparent bg-canvas/0"
      }`}
    >
      <a
        href="#main"
        className="sr-only-focusable absolute left-4 top-3 z-50 rounded-[10px] bg-signal px-4 py-2 font-semibold text-ink"
      >
        Skip to content
      </a>
      <nav aria-label="Main" className="container-site flex h-16 items-center justify-between gap-6 md:h-[72px]">
        <Link href="/" aria-label="ARBYNEX home" className="flex shrink-0 items-center py-2">
          <Logo height={22} animate />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          <li>
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-expanded={agentsOpen}
                aria-controls="nav-agents"
                onClick={() => setAgentsOpen((o) => !o)}
                className="flex min-h-11 items-center gap-1.5 rounded-[10px] px-3 text-[15px] text-body hover:text-fg"
              >
                Agents
                <ChevronDown size={16} strokeWidth={1.5} aria-hidden className={`transition-transform ${agentsOpen ? "rotate-180" : ""}`} />
              </button>
              <div
                id="nav-agents"
                hidden={!agentsOpen}
                className="absolute left-0 top-full mt-2 w-[min(640px,80vw)] rounded-[16px] border border-line bg-graphite p-3"
              >
                <ul className="grid grid-cols-2 gap-1">
                  {agents.map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={`/agents/${a.slug}`}
                        className="group flex gap-3 rounded-[10px] p-3 hover:bg-canvas"
                      >
                        <AgentIcon name={a.icon} className="mt-0.5 shrink-0 text-slate group-hover:text-fg" />
                        <span>
                          <span className="block text-[15px] font-medium text-fg">{a.name}</span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-slate">{a.outcome}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/agents" className="mt-1 block rounded-[10px] px-3 py-2.5 font-mono text-[12px] uppercase tracking-[0.12em] text-slate hover:text-fg">
                  All agents →
                </Link>
              </div>
            </div>
          </li>
          {nav.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className="flex min-h-11 items-center rounded-[10px] px-3 text-[15px] text-body hover:text-fg aria-[current=page]:text-fg"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/audit"
            onClick={() => track("cta_audit_click", { location: "nav" })}
            className={buttonClass("primary") + " min-h-11! px-4!"}
          >
            <span className="hidden sm:inline">{cta.auditShort}</span>
            <span className="sm:hidden">{cta.auditMobile}</span>
          </Link>
          <button
            ref={menuBtnRef}
            type="button"
            onClick={openSheet}
            aria-label="Open menu"
            aria-haspopup="dialog"
            className="flex size-11 items-center justify-center rounded-[10px] border border-line text-fg lg:hidden"
          >
            <Menu size={20} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </nav>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={() => menuBtnRef.current?.focus()}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-canvas p-0 text-body backdrop:bg-ink/80 lg:hidden"
      >
        <div className="container-site flex h-16 items-center justify-between">
          <Logo height={22} />
          <button
            type="button"
            onClick={closeSheet}
            aria-label="Close menu"
            className="flex size-11 items-center justify-center rounded-[10px] border border-line text-fg"
          >
            <X size={20} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
        <div className="container-site pb-10 pt-4">
          <p className="text-label text-slate">Agents</p>
          <ul className="mt-3 grid gap-1">
            {agents.map((a) => (
              <li key={a.slug}>
                <Link href={`/agents/${a.slug}`} onClick={closeSheet} className="flex min-h-11 items-center gap-3 rounded-[10px] py-2 text-[17px] text-fg">
                  <AgentIcon name={a.icon} className="text-slate" />
                  {a.name}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 grid gap-1 border-t border-line pt-6">
            {[{ label: "All agents", href: "/agents" }, ...nav, { label: "SaaS & MVPs", href: "/saas" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={closeSheet} className="flex min-h-11 items-center text-[17px] text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/audit"
            onClick={() => {
              track("cta_audit_click", { location: "mobile_menu" });
              closeSheet();
            }}
            className={buttonClass("primary") + " mt-8 w-full"}
          >
            {cta.audit}
          </Link>
        </div>
      </dialog>
    </header>
  );
}
