import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using arbynex.com, the site agent and the savings calculator.",
  alternates: { canonical: "/terms" },
};

// TODO(arbaz): have this reviewed
export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="28 November 2026">
      <p>These terms cover your use of arbynex.com. Work we do for clients is covered by a separate written agreement. This is a draft and is being reviewed.</p>
      <div>
        <h2>Information on this site</h2>
        <p>We keep the information here accurate, but it is general and may change. Agent logs, chat transcripts and reports marked &ldquo;Illustrative&rdquo; or &ldquo;Example&rdquo; are examples, not real client data.</p>
      </div>
      <div>
        <h2>The savings calculator</h2>
        <p>Calculator results are estimates based on the numbers you enter. They are not a guarantee or a quote.</p>
      </div>
      <div>
        <h2>The site agent</h2>
        <p>The site agent is an AI and can make mistakes. It only answers from information on this site. Prices and commitments are confirmed only in a written quote from us.</p>
      </div>
      <div>
        <h2>Acceptable use</h2>
        <p>Please don&apos;t try to misuse the site agent or forms, overload the site, or use it to send spam.</p>
      </div>
      <div>
        <h2>Contact</h2>
        <p>
          Questions about these terms: <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
        </p>
      </div>
    </LegalPage>
  );
}
