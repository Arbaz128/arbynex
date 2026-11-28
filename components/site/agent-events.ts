// Tiny event bus so any button can open the site-agent sheet without
// importing the (lazy) chat bundle.
export function openSiteAgent(source: string) {
  window.dispatchEvent(new CustomEvent("arbynex:open-agent", { detail: { source } }));
}
