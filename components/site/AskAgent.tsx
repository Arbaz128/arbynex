"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MessageSquare } from "lucide-react";
import { cta } from "@/content/site";

const SheetChat = dynamic(() => import("./chat/SiteAgentChat").then((m) => m.SiteAgentChat), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center font-mono text-[12px] uppercase tracking-[0.12em] text-slate">Loading agent…</div>
  ),
});

/**
 * Quiet "Ask our agent" pill + right-side sheet. Never auto-opens, no sound.
 * The chat bundle loads only on first open. Native <dialog> gives focus trap and Esc.
 */
export function AskAgent() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState("pill");
  const pathname = usePathname();

  const show = (from: string) => {
    setSource(from);
    setMounted(true);
    setOpen(true);
    dialogRef.current?.showModal();
    document.documentElement.style.overflow = "hidden";
  };

  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const onOpen = (e: Event) => show((e as CustomEvent<{ source: string }>).detail?.source ?? "event");
    window.addEventListener("arbynex:open-agent", onOpen);
    return () => window.removeEventListener("arbynex:open-agent", onOpen);
  }, []);

  return (
    <>
      <button
        ref={pillRef}
        type="button"
        onClick={() => show("pill")}
        aria-haspopup="dialog"
        className={`fixed bottom-[84px] end-4 z-30 flex min-h-11 items-center gap-2 rounded-full border border-line bg-graphite py-2 ps-2 pe-4 text-[14px] font-medium text-white transition-[border-color,transform] duration-150 hover:-translate-y-px hover:border-line-strong md:bottom-6 md:end-6 ${
          ["/audit", "/try", "/home-services"].includes(pathname) ? "hidden md:flex" : ""
        } ${open ? "invisible" : ""}`}
      >
        <span className="flex size-7 items-center justify-center rounded-full border border-agent-border bg-agent-fill">
          <MessageSquare size={14} strokeWidth={1.75} aria-hidden className="text-signal" />
        </span>
        {cta.ask}
      </button>
      <dialog
        ref={dialogRef}
        aria-label="ARBYNEX site agent"
        onClose={() => {
          setOpen(false);
          document.documentElement.style.overflow = "";
          pillRef.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        className="agent-sheet fixed inset-y-0 end-0 start-auto m-0 h-dvh max-h-none w-full max-w-none border-0 bg-ink p-0 text-body backdrop:bg-ink/75 sm:w-[440px] sm:border-s sm:border-line"
      >
        <div className="h-full">{mounted && <SheetChat layout="sheet" source={source} onClose={close} />}</div>
      </dialog>
    </>
  );
}
