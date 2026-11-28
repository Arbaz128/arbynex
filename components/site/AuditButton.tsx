"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { track } from "@/lib/analytics";
import { buttonClass } from "./ui";

export function AuditButton({
  location,
  children,
  surface = "ink",
  href = "/audit",
  className = "",
}: {
  location: string;
  children: ReactNode;
  surface?: "ink" | "graphite" | "paper";
  href?: string;
  className?: string;
}) {
  return (
    <Link href={href} onClick={() => track("cta_audit_click", { location })} className={`${buttonClass("primary", surface)} ${className}`}>
      {children}
    </Link>
  );
}
