"use client";

import { usePathname, useRouter } from "next/navigation";
import { cta } from "@/content/site";
import { buttonClass } from "./ui";
import { openSiteAgent } from "./agent-events";

/**
 * On the home page: scroll to #live-agent and focus its input.
 * Elsewhere: open the "Ask our agent" side sheet.
 */
export function TalkToAgentButton({ surface = "ink" }: { surface?: "ink" | "paper" }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <button
      type="button"
      className={buttonClass("secondary", surface)}
      onClick={() => {
        const target = document.getElementById("live-agent");
        if (target) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          window.dispatchEvent(new CustomEvent("arbynex:focus-live-agent"));
        } else if (pathname === "/") {
          router.push("/#live-agent");
        } else {
          openSiteAgent("cta");
        }
      }}
    >
      {cta.talk}
    </button>
  );
}
