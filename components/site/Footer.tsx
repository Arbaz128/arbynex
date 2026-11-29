import Link from "next/link";
import { agents } from "@/content/agents";
import { footerCompany, site, whatsappUrl } from "@/content/site";
import { Logo } from "./Logo";
import { ContactLink } from "./ContactLink";
import { ThemeSelect } from "./ThemeControls";

export function Footer() {
  const wa = whatsappUrl();
  const year = new Date().getFullYear();
  const linkCls = "inline-flex min-h-11 items-center text-[15px] text-body hover:text-fg md:min-h-9";

  return (
    <footer data-hide-sticky className="border-t border-line bg-canvas">
      <div className="container-site grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <Logo height={22} />
          <p className="mt-5 text-[15px] text-fg">{site.masterLine}</p>
          {/* TODO(arbaz): confirm location line */}
          <p className="mt-2 text-[14px] text-slate">{site.locationLine}</p>
        </div>
        <nav aria-label="Agents" className="md:col-span-3">
          <h2 className="text-label text-slate">Agents</h2>
          <ul className="mt-4 grid">
            {agents.map((a) => (
              <li key={a.slug}>
                <Link href={`/agents/${a.slug}`} className={linkCls}>
                  {a.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company" className="md:col-span-2">
          <h2 className="text-label text-slate">Company</h2>
          <ul className="mt-4 grid">
            {footerCompany.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkCls}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <h2 className="text-label text-slate">Contact</h2>
          <ul className="mt-4 grid">
            <li>
              <ContactLink kind="email" href={`mailto:${site.contact.email}`} className={linkCls}>
                {site.contact.email}
              </ContactLink>
            </li>
            {wa && (
              <li>
                <ContactLink kind="whatsapp" href={wa} className={linkCls}>
                  WhatsApp
                </ContactLink>
              </li>
            )}
            <li>
              <a href={site.contact.linkedinFounder} rel="noopener" target="_blank" className={linkCls}>
                LinkedIn (founder)
              </a>
            </li>
            <li>
              <a href={site.contact.linkedinCompany} rel="noopener" target="_blank" className={linkCls}>
                LinkedIn (company)
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-site flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line py-6 font-mono text-[12px] uppercase tracking-[0.12em] text-slate">
        <span>© {year} ARBYNEX</span>
        <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-fg">Privacy</Link>
        <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-fg">Terms</Link>
        <div className="w-full font-sans normal-case tracking-normal sm:ms-auto sm:w-auto">
          <ThemeSelect />
        </div>
      </div>
    </footer>
  );
}
