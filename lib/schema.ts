// JSON-LD builders. Everything is generated from the content files.
import type { Agent, Faq } from "@/content/agents";
import { getPlan } from "@/content/pricing";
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
      knowsAbout: ["AI agents", "AI Agents as a Service", "Customer support automation", "Voice agents", "Custom SaaS"],
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: site.founder.schemaName,
      jobTitle: site.founder.role,
      worksFor: { "@id": ORG_ID },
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

export function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes.flat() };
}
