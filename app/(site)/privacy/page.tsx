import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How ARBYNEX handles information from the audit form, the site agent, analytics, email and booking.",
  alternates: { canonical: "/privacy" },
};

// TODO(arbaz): have this reviewed
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="28 November 2026">
      <p>This page explains, in plain English, what information arbynex.com collects and what we do with it. It is a draft and is being reviewed.</p>
      <div>
        <h2>The audit form</h2>
        <p>When you request an audit we receive what you type: name, work email, company, website, the work you want handled, volume, tools and notes, plus where you came from (UTM parameters, landing page and referrer). We use it only to prepare your audit and demo and to contact you about it.</p>
      </div>
      <div>
        <h2>The site agent</h2>
        <p>Messages you send to the site agent are processed by our AI model provider to generate replies. We don&apos;t store chat transcripts. If you choose to share your name and email and agree to be contacted, the agent sends us those details with a short summary of the conversation. Please don&apos;t share sensitive information in the chat.</p>
      </div>
      <div>
        <h2>Analytics</h2>
        <p>We use cookieless analytics to count page views and a few actions (for example, clicking the audit button). It doesn&apos;t use cookies or build a profile of you.</p>
      </div>
      <div>
        <h2>Who processes data for us</h2>
        <ul>
          <li>Resend, to send email notifications and replies.</li>
          <li>Cal.com, when you book a time.</li>
          <li>Anthropic, to run the site agent.</li>
          <li>Vercel, which hosts the site and provides analytics.</li>
          <li>Cloudflare Turnstile, to block spam on forms.</li>
        </ul>
      </div>
      <div>
        <h2>How long we keep it</h2>
        <p>We keep lead information for as long as we&apos;re in contact about your project, and delete it on request.</p>
      </div>
      <div>
        <h2>Your choices</h2>
        <p>
          To see, correct or delete what we hold about you, email <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
        </p>
      </div>
    </LegalPage>
  );
}
