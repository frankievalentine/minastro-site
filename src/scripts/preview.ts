import { INSTALL_COMMAND, type Entry, type EntryStatus } from "../data/content";
import { editorView } from "../lib/editor-view";
import { html } from "../lib/html";
import { morph } from "../lib/morph";
import {
  entryPath,
  entryTitle,
  freshState,
  isLive,
  parseRoute,
  sectionOf,
  shownEntries,
  type Comment,
  type CommentStatus,
  type NavId,
  type Route,
  type State,
} from "../lib/state";
import { mainView } from "../lib/views";
import { closeMobileSidebar } from "./shell";

// Everything here lives in this tab's memory. Nothing is stored or sent.

const main = document.querySelector<HTMLElement>("#main-content");
const editor = document.querySelector<HTMLElement>("#editor");
const searchDialog = document.querySelector<HTMLDialogElement>("#search-dialog");
const searchInput = document.querySelector<HTMLInputElement>("#search-input");
const searchResults = document.querySelector<HTMLElement>("#search-results");
const searchStatus = document.querySelector<HTMLElement>("#search-status");

let state = freshState(parseRoute(new URL(location.href), {}) ?? { page: "other" });
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

// Keep what someone typed into the comment form before this script loaded.
for (const field of ["name", "email", "body"] as const) {
  state.reply[field] = main?.querySelector<HTMLInputElement>(`[data-field="reply:${field}"]`)?.value ?? "";
}

function update(patch: Partial<State>): void {
  const previous = state;
  state = { ...state, ...patch };
  render(previous);
}

function render(previous: State): void {
  const view = mainView(state);
  if (main && view) morph(main, view);
  if (editor) morph(editor, editorView(state));
  document.body.toggleAttribute("data-editor", state.panel !== null);
  renderShell();
  fitInlineFields();

  if (state.panel !== previous.panel || state.editing !== previous.editing) {
    const body = editor?.querySelector(".editor-body");
    if (body) body.scrollTop = 0;
  }
  if (state.panel && state.panel !== previous.panel) focusEditor("#editor-heading");
  if (!state.panel && previous.panel) focusEditor("#editor-open");
}

/** Applies the site title, tagline, and menu to the sidebar, which every page shares. */
function renderShell(): void {
  const title = state.title.trim() || "Untitled site";
  for (const element of document.querySelectorAll("[data-site-title]")) element.textContent = title;
  for (const element of document.querySelectorAll("[data-site-tagline]")) element.textContent = state.tagline;
  const section = sectionOf(state);
  for (const { id, label, shown } of state.menu) {
    const item = document.querySelector<HTMLElement>(`[data-nav="${id}"]`);
    const link = item?.querySelector("a");
    const text = link?.querySelector("span");
    if (!item || !link || !text) continue;
    item.hidden = !shown;
    text.textContent = label.trim() || "Untitled";
    if (section === id) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (state.route.page === "other") return;
  const entry = state.route.page === "entry" ? shownEntries(state)[state.route.id] : undefined;
  const page = entry ? entryTitle(entry) : state.menu.find(({ id }) => id === section)?.label.trim();
  document.title = section === "about" ? initialHomeTitle : `${page || "Untitled"} • ${title}`;
}

const initialHomeTitle = "minastro: a personal-site theme for Astro and EmDash";

/** Grows the on-page text boxes in browsers that cannot do it in CSS. */
function fitInlineFields(): void {
  if (CSS.supports("field-sizing", "content")) return;
  for (const field of document.querySelectorAll<HTMLTextAreaElement>(".inline-edit")) {
    field.style.height = "auto";
    field.style.height = `${field.scrollHeight}px`;
  }
}

function pathOf(route: Route): string {
  if (route.page === "entry") return entryPath(route.id, (state.draft[route.id] ?? state.live[route.id]) as Entry);
  return { about: "/", posts: "/posts", projects: "/projects", news: "/newsletter", other: location.pathname }[route.page];
}

/** Keeps an open edit form on the page being shown. The draft it leaves behind is kept. */
function followRoute(route: Route): Partial<State> {
  if (state.panel !== "edit") return {};
  if (route.page === "about") return { editing: "home", justPublished: null };
  if (route.page === "entry") return { editing: route.id, justPublished: null };
  return { panel: "list" };
}

const focusEditor = (selector: string) => editor?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });

function navigate(route: Route, patch: Partial<State> = {}): void {
  const moved = JSON.stringify(route) !== JSON.stringify(state.route);
  // Leaving a page this script cannot render, such as the 404 page, still works:
  // the main column is replaced like any other.
  if (moved) history.pushState(null, "", pathOf(route));
  update({ route, ...(moved && followRoute(route)), ...patch });
  closeMobileSidebar();
  if (!moved) return;
  window.scrollTo({ top: 0, behavior: "instant" });
  if (!state.panel) main?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
}

function edit(id: string): void {
  if (!Object.hasOwn(state.draft, id)) return;
  update({ panel: "edit", editing: id, justPublished: null });
  revealEntry(id);
}

/** Scrolls the entry being edited into the part of the page the panel leaves visible. */
function revealEntry(id: string): void {
  const target = main?.querySelector(`[data-entry="${CSS.escape(id)}"]`);
  if (!target) return;
  const { top, bottom } = target.getBoundingClientRect();
  const panelTop = matchMedia("(max-width: 63.99rem)").matches ? (editor?.firstElementChild?.getBoundingClientRect().top ?? innerHeight) : innerHeight;
  if (top < 16 || bottom > panelTop - 16) window.scrollBy({ top: top - 24, behavior: "instant" });
}

function add(type: "post" | "project"): void {
  const added = state.added + 1;
  const id = `${type}${added}`;
  const entry: Entry =
    type === "post"
      ? { type, title: "My new post", description: "Write a sentence that tells readers what this is about.", content: "Start writing here.", tags: "Notes", image: false }
      : { type, title: "My new project", description: "Describe what it does and who it is for.", content: "Start writing here.", tags: "New", image: false, status: "wip", featured: true };
  const order = [...state.order];
  const first = order.findIndex((key) => state.draft[key]?.type === type);
  order.splice(first < 0 ? order.length : first, 0, id);
  const index = type === "post" ? "posts" : "projects";
  navigate({ page: state.route.page === index ? index : "about" }, { added, order, draft: { ...state.draft, [id]: entry } });
  edit(id);
}

function discard(): void {
  const id = state.editing;
  const draft = { ...state.draft };
  if (isLive(state, id)) {
    draft[id] = state.live[id] as Entry;
    update({ draft });
    focusEditor("#editor-heading");
    return;
  }
  delete draft[id];
  const patch = { draft, order: state.order.filter((key) => key !== id), panel: "list", editing: "home" } as const;
  if (state.route.page === "entry" && state.route.id === id) leaveEntry(patch);
  else update(patch);
}

/** Goes home from an entry that no longer exists, without leaving its address in the history. */
function leaveEntry(patch: Partial<State>): void {
  history.replaceState(null, "", "/");
  update({ ...patch, route: { page: "about" } });
  window.scrollTo({ top: 0, behavior: "instant" });
}

function mark(id: string, status: CommentStatus): void {
  const comment = state.comments.find((item) => item.id === id);
  if (!comment) return;
  const patch: Partial<State> = {
    comments: state.comments.map((item) => (item.id === id ? { ...item, status } : item)),
    submittedOn: null,
  };
  // The buttons just used are gone, so move to the next comment in the queue.
  const focusNext = () => focusEditor(editor?.querySelector("[data-queued]") ? "[data-queued] button" : "#queue-heading");
  if (status !== "approved" || !isLive(state, comment.post)) {
    update(patch);
    focusNext();
    return;
  }
  navigate({ page: "entry", id: comment.post }, patch);
  focusNext();
  main?.querySelector(`[data-comment="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "center", behavior: "instant" });
}

async function copyInstall(): Promise<void> {
  let copied: State["copied"] = "yes";
  try {
    await navigator.clipboard.writeText(INSTALL_COMMAND);
  } catch {
    copied = "failed";
  }
  update({ copied });
  clearTimeout(copiedTimer);
  // After a failure the command stays on the page to be selected.
  if (copied === "yes") copiedTimer = setTimeout(() => update({ copied: "" }), 1800);
}

const actions: Record<string, (id: string) => void> = {
  "edit-home": () => edit("home"),
  "copy-install": () => void copyInstall(),
  "add-post": () => add("post"),
  "add-project": () => add("project"),
  "edit-current": () => {
    if (state.route.page === "about") edit("home");
    else if (state.route.page === "entry") edit(state.route.id);
    else update({ panel: "list" });
  },
  edit: (id) => {
    if (!Object.hasOwn(state.draft, id)) return;
    navigate(id === "home" ? { page: "about" } : { page: "entry", id }, { panel: "edit", editing: id, justPublished: null });
    revealEntry(id);
  },
  "open-list": () => update({ panel: "list" }),
  "open-comments": () => update({ panel: "comments", tab: "pending" }),
  "open-settings": () => update({ panel: "settings" }),
  tab: (id) => update({ tab: id as CommentStatus }),
  "mark-approved": (id) => mark(id, "approved"),
  "mark-spam": (id) => mark(id, "spam"),
  "mark-trash": (id) => mark(id, "trash"),
  publish: () => {
    update({ live: { ...state.live, [state.editing]: state.draft[state.editing] as Entry }, justPublished: state.editing });
    focusEditor("#editor-heading");
  },
  discard,
  reset: () => {
    const known = parseRoute(new URL(location.href), {});
    const patch = { ...freshState(state.route), panel: "list" } as const;
    if (state.route.page === "entry" && known?.page !== "entry") leaveEntry(patch);
    else update(patch);
  },
  "close-editor": () => {
    if (state.route.page === "entry" && !isLive(state, state.route.id)) leaveEntry({ panel: null });
    else update({ panel: null });
  },
};

function change(field: string, input: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): void {
  const [scope, key = ""] = field.split(":");
  const checked = input instanceof HTMLInputElement && input.checked;
  if (scope === "entry") {
    const entry = { ...(state.draft[state.editing] as Entry) };
    if (key === "title") entry.title = input.value.replace(/\n/g, " ");
    if (key === "description") entry.description = input.value;
    if (key === "content") entry.content = input.value;
    if (key === "tags") entry.tags = input.value;
    if (key === "status") entry.status = input.value as EntryStatus;
    if (key === "featured") entry.featured = checked;
    if (key === "image") entry.image = checked;
    update({ justPublished: null, draft: { ...state.draft, [state.editing]: entry } });
  }
  if (scope === "reply" && (key === "name" || key === "email" || key === "body")) update({ reply: { ...state.reply, [key]: input.value } });
  if (scope === "site" && key === "title") update({ title: input.value });
  if (scope === "site" && key === "tagline") update({ tagline: input.value });
  const setMenu = (patch: { label?: string; shown?: boolean }) =>
    update({ menu: state.menu.map((item) => (item.id === (key as NavId) ? { ...item, ...patch } : item)) });
  if (scope === "menu-label") setMenu({ label: input.value });
  if (scope === "menu-shown") setMenu({ shown: checked });
}

document.addEventListener("input", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement || input instanceof HTMLSelectElement)) return;
  if (input === searchInput) renderSearch();
  else if (input.dataset.field) change(input.dataset.field, input);
});

document.addEventListener("submit", (event) => {
  const form = event.target as HTMLFormElement;
  if (form.dataset.form !== "comment" || state.route.page !== "entry") return;
  event.preventDefault();
  const [name, email, body] = [state.reply.name.trim(), state.reply.email.trim(), state.reply.body.trim()];
  if (!name || !body) return;
  const date = new Date().toLocaleString("en-US", { year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  const comment: Comment = { id: `c${state.comments.length + 1}`, post: state.route.id, name, email, body, status: "pending", date };
  update({ comments: [...state.comments, comment], reply: { ...state.reply, body: "" }, submittedOn: comment.post });
});

document.addEventListener("click", (event) => {
  const target = event.target as Element;
  const button = target.closest<HTMLElement>("[data-action]");
  if (button) {
    const action = button.dataset.action ?? "";
    if (Object.hasOwn(actions, action)) actions[action]?.(button.dataset.id ?? "");
    return;
  }
  const link = target.closest<HTMLAnchorElement>("a[href]");
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.target || link.origin !== location.origin || link.getAttribute("href")?.startsWith("#")) return;
  const card = link.dataset.entry;
  if (state.panel && card) {
    event.preventDefault();
    edit(card);
    return;
  }
  const route = parseRoute(new URL(link.href), shownEntries(state));
  if (!route) return;
  event.preventDefault();
  const fromSearch = searchDialog?.contains(link);
  if (fromSearch) searchDialog?.close();
  navigate(route, fromSearch ? { panel: null } : {});
});

window.addEventListener("popstate", () => {
  const route = parseRoute(new URL(location.href), shownEntries(state));
  if (!route) location.reload();
  else if (JSON.stringify(route) !== JSON.stringify(state.route)) update({ route, ...followRoute(route) });
});

function renderSearch(): void {
  const query = searchInput?.value.trim().toLowerCase() ?? "";
  const matches = state.order.filter((id) => {
    const entry = state.live[id];
    return entry && entry.type !== "home" && `${entry.title} ${entry.description} ${entry.content}`.toLowerCase().includes(query);
  });
  if (searchResults) {
    morph(
      searchResults,
      matches.length
        ? html`${matches.map((id) => {
            const entry = state.live[id] as Entry;
            return html`<a href="${entryPath(id, entry)}" class="flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-sm outline-none transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"><span class="min-w-0 flex-1 truncate font-medium">${entryTitle(entry)}</span><span class="text-xs text-muted-foreground">${entry.type === "post" ? "Post" : "Project"}</span></a>`;
          })}`
        : html`<p class="px-3 py-8 text-center text-sm text-muted-foreground">Nothing published matches that search.</p>`,
    );
  }
  if (searchStatus) searchStatus.textContent = matches.length === 1 ? "1 result" : `${matches.length} results`;
}

searchDialog?.addEventListener("keydown", (event) => {
  const results = [...(searchResults?.querySelectorAll("a") ?? [])];
  const current = results.indexOf(document.activeElement as HTMLAnchorElement);
  if (event.key === "ArrowDown") results[Math.min(current + 1, results.length - 1)]?.focus();
  else if (event.key === "ArrowUp" && current > 0) results[current - 1]?.focus();
  else if (event.key === "ArrowUp") searchInput?.focus();
  else if (event.key === "Enter" && !event.isComposing && document.activeElement === searchInput) results[0]?.click();
  else if (event.key === "Escape" && !event.isComposing) searchDialog.close();
  else return;
  event.preventDefault();
});

function openSearch(): void {
  if (!searchDialog || searchDialog.open) return;
  if (searchInput) searchInput.value = "";
  renderSearch();
  searchDialog.showModal();
  searchInput?.focus();
}

document.querySelector("#search-trigger")?.addEventListener("click", openSearch);
searchDialog?.addEventListener("click", (event) => {
  if (event.target === searchDialog) searchDialog.close();
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (searchDialog?.open) searchDialog.close();
    else openSearch();
  }
});

if (editor) morph(editor, editorView(state));
// An entry added before a reload is gone, so drop its leftover address.
if (/^#(post|project)\d+$/.test(location.hash)) history.replaceState(null, "", location.pathname);
