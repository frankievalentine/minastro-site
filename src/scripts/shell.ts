import "basecoat-css/basecoat";
import "basecoat-css/popover";

const sidebar = document.querySelector<HTMLElement>("#site-sidebar");
const openButton = document.querySelector<HTMLButtonElement>("#sidebar-open");
const searchButton = document.querySelector<HTMLButtonElement>("#search-trigger");
const page = document.querySelector<HTMLElement>("#site-sidebar + *");
const editor = document.querySelector<HTMLElement>("#editor");
const desktopQuery = window.matchMedia("(min-width: 768px)");

const setSidebar = (open: boolean, restoreFocus = false) => {
  sidebar?.setAttribute("aria-hidden", String(!open));
  openButton?.setAttribute("aria-expanded", String(open));
  const covered = open && !desktopQuery.matches;
  document.body.classList.toggle("sidebar-open", covered);
  // While the menu covers the page, keep the keyboard and screen readers inside it.
  if (page) page.inert = covered;
  if (editor) editor.inert = covered;
  // Basecoat closes every popover that does not contain the source of this event.
  if (!open) document.dispatchEvent(new CustomEvent("basecoat:popover", { detail: { source: document.body } }));
  if (covered) searchButton?.focus();
  if (!open && restoreFocus) openButton?.focus();
};

const syncSidebar = () => setSidebar(desktopQuery.matches);
openButton?.addEventListener("click", () => setSidebar(true));
sidebar?.addEventListener("click", (event) => {
  if (event.target === sidebar) setSidebar(false, true);
  if (!desktopQuery.matches && (event.target as Element).closest("nav a")) setSidebar(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !desktopQuery.matches && sidebar?.getAttribute("aria-hidden") === "false") setSidebar(false, true);
});
desktopQuery.addEventListener("change", syncSidebar);
syncSidebar();
// Until this is set, the stylesheet keeps the menu hidden on phones, so it never flashes open.
sidebar?.setAttribute("data-sidebar-initialized", "");

const themeToggle = document.querySelector<HTMLButtonElement>("#theme-toggle");
themeToggle?.addEventListener("click", () => {
  const isDark = !document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", isDark);
  try { localStorage.setItem("theme", isDark ? "dark" : "light"); } catch { /* Theme still applies for this visit. */ }
});

export function closeMobileSidebar(): void {
  if (!desktopQuery.matches && sidebar?.getAttribute("aria-hidden") === "false") setSidebar(false);
}
