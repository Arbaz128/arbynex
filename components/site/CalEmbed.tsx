"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { calLink, calUrl, cta, site } from "@/content/site";
import { track } from "@/lib/analytics";
import { currentTheme } from "@/lib/theme";
import { NearViewport } from "./NearViewport";

type CalProps = { link: string; name?: string; email?: string; location: string };

const CalInline = dynamic(
  () =>
    import("@calcom/embed-react").then(({ default: Cal, getCalApi }) => {
      function Inline({ link, name, email, location }: CalProps) {
        useEffect(() => {
          let cancelled = false;
          getCalApi({ namespace: "audit" })
            .then((api) => {
              if (cancelled) return;
              api("ui", { theme: currentTheme(), cssVarsPerTheme: { dark: { "cal-brand": "#2CE5A7" }, light: { "cal-brand": "#0B7A5A" } }, hideEventTypeDetails: false });
              api("on", {
                action: "bookingSuccessful",
                callback: () => track("cal_booking_completed", { location }),
              });
            })
            .catch(() => {});
          return () => {
            cancelled = true;
          };
        }, [location]);
        return (
          <Cal
            namespace="audit"
            calLink={link}
            style={{ width: "100%", height: "100%", overflow: "auto" }}
            config={{ layout: "month_view", theme: currentTheme(), ...(name ? { name } : {}), ...(email ? { email } : {}) }}
          />
        );
      }
      return Inline;
    }),
  { ssr: false, loading: () => <div className="h-full" /> },
);

function Fallback() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="text-[16px] text-body">Booking calendar not available here. Email us and we&apos;ll send you times.</p>
      <a href={calUrl()} className="font-semibold text-accent underline underline-offset-[3px]">
        {calLink() ? "Open the booking page" : `Email ${site.contact.email}`}
      </a>
    </div>
  );
}

/**
 * Cal.com inline embed, loaded only when near the viewport. Space is reserved
 * so nothing shifts. Without NEXT_PUBLIC_CAL_LINK it shows a mailto fallback.
 */
export function CalEmbed({ location, name, email }: { location: string; name?: string; email?: string }) {
  const link = calLink();
  const [failed, setFailed] = useState(false);

  // If the iframe hasn't appeared after a while (blocked, offline), show the fallback link.
  useEffect(() => {
    if (!link) return;
    const t = setTimeout(() => {
      if (!document.querySelector(`iframe[name*="cal-embed"], cal-inline iframe, iframe[src*="cal.com"]`)) setFailed(true);
    }, 15000);
    return () => clearTimeout(t);
  }, [link]);

  return (
    <div className={`overflow-hidden rounded-[16px] border border-line bg-graphite ${!link || failed ? "" : "h-[640px] md:h-[700px]"}`}>
      {!link || failed ? (
        <Fallback />
      ) : (
        <NearViewport minHeight="100%" margin="300px" placeholder={<div className="flex h-full items-center justify-center font-mono text-[12px] uppercase tracking-[0.12em] text-slate">{cta.audit}…</div>}>
          <div className="h-[640px] md:h-[700px]">
            <CalInline link={link} name={name} email={email} location={location} />
          </div>
        </NearViewport>
      )}
      {link && !failed && (
        <noscript>
          <a href={calUrl()}>Open the booking page</a>
        </noscript>
      )}
    </div>
  );
}
