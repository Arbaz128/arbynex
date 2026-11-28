"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

export function ContactLink({
  kind,
  href,
  className,
  children,
}: {
  kind: "email" | "whatsapp";
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const external = kind === "whatsapp";
  return (
    <a
      href={href}
      className={className}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener" : undefined}
      onClick={() => track(kind === "email" ? "email_click" : "whatsapp_click")}
    >
      {children}
    </a>
  );
}
