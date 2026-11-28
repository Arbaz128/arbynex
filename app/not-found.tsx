import type { Metadata } from "next";
import { SiteNav } from "@/components/site/SiteNav";
import { Footer } from "@/components/site/Footer";
import { NotFoundLog } from "@/components/site/NotFoundLog";
import { ButtonLink, TextLink } from "@/components/site/ui";
import { cta } from "@/content/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <SiteNav />
      <main id="main" tabIndex={-1} className="section-pad outline-none">
        <div className="container-site flex flex-col items-center text-center">
          <div className="w-full max-w-[560px] text-left">
            <NotFoundLog />
          </div>
          <h1 className="text-h2 mt-12 text-white">This page isn&apos;t here.</h1>
          <p className="mt-4 max-w-[480px] text-body">The link may be old, or the page has moved. These will get you back on track.</p>
          <div className="mt-8 flex flex-col items-center gap-5 sm:flex-row">
            <ButtonLink href="/audit">{cta.audit}</ButtonLink>
            <TextLink href="/">Home</TextLink>
            <TextLink href="/agents">Agents</TextLink>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
