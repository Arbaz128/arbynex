import { SiteNav } from "@/components/site/SiteNav";
import { Footer } from "@/components/site/Footer";
import { StickyCta } from "@/components/site/StickyCta";
import { AskAgent } from "@/components/site/AskAgent";
import { JsonLd } from "@/components/site/JsonLd";
import { graph, organizationSchema } from "@/lib/schema";
import { Analytics } from "@/components/site/Analytics";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={graph(organizationSchema())} />
      <SiteNav />
      <main id="main" tabIndex={-1} className="pb-[72px] outline-none md:pb-0">
        {children}
      </main>
      <Footer />
      <StickyCta />
      <AskAgent />
      <Analytics />
    </>
  );
}
