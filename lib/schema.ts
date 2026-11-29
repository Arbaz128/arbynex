// JSON-LD builders. Everything is generated from the content files.
import type { Agent, Faq } from "@/content/agents";
import { getPlan, plans } from "@/content/pricing";
import { site, SITE_URL } from "@/content/site";

const ORG_ID = `${SITE_URL}/#organization`;
const PERSON_ID = `${SITE_URL}/#founder`;

export function organizationSchema() {
  return [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: site.name,
      url: SITE_URL,
      logo: `${SITE_URL}/logo/arbynex-icon-1024.png`,
      email: site.contact.email,
      description: site.description,
      slogan: site.masterLine,
      sameAs: [site.contact.linkedinCompany, site.contact.linkedinFounder],
      founder: { "@id": PERSON_ID },
      areaServed: site.areaServed,
      knowsAbout: ["AI agents", "AI Agents as a Service", "Customer support automation", "Voice agents", "Missed-call text-back", "Lead response automation", "Custom SaaS"],
      contactPoint: { "@type": "ContactPoint", contactType: "sales", email: site.contact.email, url: `${SITE_URL}/audit`, availableLanguage: ["English"] },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "AI agent plans",
        url: `${SITE_URL}/pricing`,
        itemListElement: plans.map((p) => ({
          "@type": "Offer",
          name: p.name,
          description: p.forWho,
          price: p.setup,
          priceCurrency: "USD",
          url: `${SITE_URL}/pricing`,
          itemOffered: { "@type": "Service", name: `${p.name} (AI Agents as a Service)`, provider: { "@id": ORG_ID } },
        })),
      },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: site.founder.schemaName,
      jobTitle: site.founder.role,
      worksFor: { "@id": ORG_ID },
      url: `${SITE_URL}/about`,
      description: `Founder of ${site.name}. Builds and runs AI agents and production software for businesses.`,
      knowsAbout: ["AI agents", "Workflow automation", "Full-stack development", "SaaS"],
      sameAs: [site.founder.linkedin],
      image: `${SITE_URL}${site.founder.photo}`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: site.name,
      description: site.description,
      publisher: { "@id": ORG_ID },
      inLanguage: "en",
    },
  ];
}

export function faqSchema(items: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${SITE_URL}${t.path}`,
    })),
  };
}

export function serviceSchema(agent: Agent) {
  const plan = getPlan(agent.pricing === "custom" ? "custom" : "single");
  const priceSpecification: object[] = [
    { "@type": "PriceSpecification", name: "Setup", price: plan.setup, priceCurrency: "USD", minPrice: plan.setup },
  ];
  if (plan.monthly) {
    priceSpecification.push({
      "@type": "UnitPriceSpecification",
      name: "Monthly",
      price: plan.monthly,
      priceCurrency: "USD",
      unitText: "MONTH",
      referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
    });
  }
  return {
    "@type": "Service",
    "@id": `${SITE_URL}/agents/${agent.slug}#service`,
    name: agent.name,
    serviceType: agent.name,
    description: agent.lead,
    provider: { "@id": ORG_ID },
    areaServed: site.areaServed,
    url: `${SITE_URL}/agents/${agent.slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: plan.setup,
      priceSpecification,
    },
  };
}

/** A specific service page that is not one of the six agents (e.g. /home-services). */
export function pageServiceSchema(o: { path: string; name: string; description: string; audience: string }) {
  const plan = getPlan("single");
  return {
    "@type": "Service",
    "@id": `${SITE_URL}${o.path}#service`,
    name: o.name,
    serviceType: o.name,
    description: o.description,
    provider: { "@id": ORG_ID },
    areaServed: site.areaServed,
    audience: { "@type": "BusinessAudience", name: o.audience },
    url: `${SITE_URL}${o.path}`,
    offers: { "@type": "Offer", priceCurrency: "USD", price: plan.setup, url: `${SITE_URL}/pricing` },
  };
}

export function aboutPageSchema() {
  return { "@type": "AboutPage", "@id": `${SITE_URL}/about#page`, url: `${SITE_URL}/about`, name: `About ${site.name}`, about: { "@id": ORG_ID }, mainEntity: { "@id": PERSON_ID } };
}

export function caseStudySchema(c: { slug: string; name: string; summary: string; stack: string[] }) {
  return {
    "@type": "CreativeWork",
    "@id": `${SITE_URL}/work/${c.slug}#case`,
    name: `${c.name} case study`,
    abstract: c.summary,
    url: `${SITE_URL}/work/${c.slug}`,
    creator: { "@id": ORG_ID },
    author: { "@id": PERSON_ID },
    keywords: c.stack.join(", "),
    inLanguage: "en",
  };
}

export function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes.flat() };
}
