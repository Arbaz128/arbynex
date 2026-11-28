"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MessageSquare, X } from "lucide-react";
import { cta } from "@/content/site";

const SheetChat = dynamic(() => import("./chat/SiteAgentChat").then((m) => m.SiteAgentChat), {
  ssr: false,
  loading: () => <p className="p-5 font-mono text-[12px] uppercase tracking-[0.12em] text-slate">Loading agent…</p>,
});

/**
 * Quiet "Ask our agent" pill + side sheet. Never auto-opens, no sound.
 * The chat bundle loads only on first open.
 */
export function AskAgent() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const [source, setSource] = useState("pill");
  const pathname = usePathname();

  const open = (from: string) => {
    setSource(from);
    setMounted(true);
    dialogRef.current?.showModal();
  };

  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<{ source: string }>).detail?.source ?? "event");
    window.addEventListener("arbynex:open-agent", onOpen);
    return () => window.removeEventListener("arbynex:open-agent", onOpen);
  }, []);

  // The home page has the full panel at #live-agent; the pill still opens the sheet.
  const close = () => {
    dialogRef.current?.close();
    pillRef.current?.focus();
  };

  return (
    <>
      <button
        ref={pillRef}
        type="button"
        onClick={() => open("pill")}
        aria-haspopup="dialog"
        className={`fixed bottom-[84px] end-4 z-30 flex min-h-11 items-center gap-2 rounded-full border border-line bg-graphite px-4 text-[14px] text-white transition-colors hover:border-line-strong md:bottom-6 md:end-6 ${
          pathname === "/audit" ? "hidden md:flex" : ""
        }`}
      >
        <MessageSquare size={16} strokeWidth={1.5} aria-hidden className="text-signal" />
        {cta.ask}
      </button>
      <dialog
        ref={dialogRef}
        aria-label="ARBYNEX site agent"
        onClose={() => pillRef.current?.focus()}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        className="fixed inset-y-0 end-0 start-auto m-0 h-dvh max-h-none w-full max-w-[460px] border-s border-line bg-ink p-0 text-body backdrop:bg-ink/70"
      >
        <div className="flex h-full flex-col p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-label text-slate">Ask our agent</p>
            <button type="button" onClick={close} aria-label="Close agent" className="flex size-11 items-center justify-center rounded-[10px] border border-line text-white">
              <X size={18} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1">{mounted && <SheetChat layout="sheet" source={source} />}</div>
          <p className="mt-3 text-[12px] leading-relaxed text-slate">
            This is a live AI agent. It only knows what&apos;s on this site. Don&apos;t share sensitive information.
          </p>
        </div>
      </dialog>
    </>
  );
}
