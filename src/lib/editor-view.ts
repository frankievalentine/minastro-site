import type { Entry } from "../data/content";
import { navigation } from "../data/content";
import { html, type SafeHtml } from "./html";
import { entryTitle, idsOf, isDirty, isLive, pendingCount, unpublishedCount, type CommentStatus, type State } from "./state";
import { icon, statusLabel } from "./views";

const mark = html`<img src="https://emdashcms.com/brand/favicon.svg" alt="" class="size-3.5 shrink-0" />`;
const close = html`<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>`;
const tabs: [CommentStatus, string][] = [["pending", "Pending"], ["approved", "Approved"], ["spam", "Spam"], ["trash", "Trash"]];
const emptyQueue: Record<CommentStatus, string> = {
  pending: "Nothing to review. Leave a comment on a post to try this.",
  approved: "No approved comments yet.",
  spam: "No spam.",
  trash: "Trash is empty.",
};

const smallButton = (action: string, label: string, id = "") =>
  html`<button type="button" class="btn" data-variant="outline" data-size="sm" data-action="${action}" data-id="${id}">${label}</button>`;

const row = (action: string, label: string, status = "", needsAttention = false, id = "") =>
  html`<button type="button" class="editor-row" data-action="${action}" data-id="${id}"><span class="min-w-0 flex-1 truncate">${label}</span>${status && html`<span class="shrink-0 text-xs ${needsAttention ? "font-medium text-editor-text" : "text-muted-foreground"}">${status}</span>`}</button>`;

function group(state: State, title: string, type: Entry["type"], addLabel = ""): SafeHtml {
  const rows = idsOf(state, state.draft, type).map((id) => {
    const changed = isDirty(state, id);
    const status = !isLive(state, id) ? "Draft" : changed ? "Unpublished changes" : "Published";
    return row("edit", entryTitle(state.draft[id] as Entry), status, changed, id);
  });
  return html`<div class="mt-5 flex min-h-8 items-center justify-between"><h3 class="text-sm font-semibold">${title}</h3>${addLabel && smallButton(`add-${type}`, addLabel)}</div><div class="mt-1 grid grid-cols-1">${rows}</div>`;
}

const listPanel = (state: State) => {
  const pending = pendingCount(state);
  return html`<div class="editor-body"><p class="text-sm text-muted-foreground">Pick something to edit, or select it on the page.</p>${group(state, "Home", "home")}${group(state, "Posts", "post", "New post")}${group(state, "Projects", "project", "New project")}<h3 class="mb-1 mt-5 text-sm font-semibold">Manage</h3><div class="grid grid-cols-1">${row("open-comments", "Comments", pending ? `${pending} to review` : "None waiting", pending > 0)}${row("open-settings", "Settings and menu")}</div><div class="mt-7">${smallButton("reset", "Reset the preview")}</div></div>`;
};

const text = (label: string, field: string, value: string) =>
  html`<label class="form-row">${label}<input class="input" type="text" value="${value}" data-field="${field}" /></label>`;

const area = (label: string, field: string, value: string, rows: number) =>
  html`<label class="form-row">${label}<textarea class="textarea" rows="${rows}" data-field="${field}">
${value}</textarea></label>`;

const check = (label: string, field: string, value: boolean) =>
  html`<label class="flex min-h-8 items-center gap-2.5 text-sm font-medium"><input class="editor-check" type="checkbox" data-field="${field}"${value && html` checked`} />${label}</label>`;

function editPanel(state: State): SafeHtml {
  const id = state.editing;
  const entry = state.draft[id] as Entry;
  const added = !isLive(state, id);
  const clean = !isDirty(state, id);
  const section = { home: "Home", post: "Posts", project: "Projects" }[entry.type];
  const status =
    state.justPublished === id
      ? "Published. This is what visitors see now."
      : added
        ? "Draft. Only you can see it."
        : clean
          ? "Published. Edit a field to see it change on the page."
          : "Draft saved. Visitors still see the published version.";
  return html`<div class="editor-body grid content-start gap-4"><p class="text-xs text-muted-foreground wrap-anywhere">${section} / ${entryTitle(entry)}</p>
    ${text("Title", "entry:title", entry.title)}
    ${area("Description", "entry:description", entry.description, entry.type === "home" ? 6 : 3)}
    ${entry.type !== "home" && area("Content", "entry:content", entry.content, 12)}
    ${entry.type === "project" && html`<label class="form-row">Status<select class="select w-full" data-field="entry:status">${Object.entries(statusLabel).map(([value, label]) => html`<option value="${value}"${entry.status === value && html` selected`}>${label}</option>`)}</select></label>${check("Featured on the homepage", "entry:featured", entry.featured === true)}`}
    ${entry.type !== "home" && html`${text("Tags, separated by commas", "entry:tags", entry.tags)}${check("Show the featured image", "entry:image", entry.image)}`}
  </div><footer class="border-t border-border px-4 py-3"><p role="status" class="mb-2.5 text-xs leading-relaxed text-muted-foreground">${status}</p><div class="flex gap-2"><button type="button" class="btn editor-primary flex-1" data-action="publish"${clean && html` disabled`}>${added ? "Publish" : "Publish changes"}</button><button type="button" class="btn" data-variant="outline" data-action="discard"${clean && html` disabled`}>Discard</button></div></footer>`;
}

function commentsPanel(state: State): SafeHtml {
  const pending = pendingCount(state);
  const queue = state.comments.filter(({ status }) => status === state.tab);
  return html`<div class="editor-body"><h3 id="queue-heading" class="text-base font-semibold outline-none" tabindex="-1">Comments</h3><div class="mb-2 mt-3 flex flex-wrap gap-1">${tabs.map(([id, label]) => html`<button type="button" class="editor-tab" aria-pressed="${id === state.tab ? "true" : "false"}" data-action="tab" data-id="${id}">${label}${id === "pending" && pending > 0 && ` ${pending}`}</button>`)}</div>${queue.map(
    (comment) => html`<article data-queued class="border-t border-border py-3.5"><p class="text-sm wrap-anywhere"><strong class="font-semibold">${comment.name}</strong> <span class="text-xs text-muted-foreground">${comment.email}</span></p><p class="mt-1 whitespace-pre-wrap text-sm leading-normal wrap-anywhere">${comment.body}</p><p class="mb-2.5 mt-1.5 text-xs text-muted-foreground wrap-anywhere">On ${state.live[comment.post] ? entryTitle(state.live[comment.post] as Entry) : "Deleted post"}</p><div class="flex gap-2">${comment.status !== "approved" && smallButton("mark-approved", "Approve", comment.id)}${comment.status !== "spam" && smallButton("mark-spam", "Spam", comment.id)}${comment.status !== "trash" && smallButton("mark-trash", "Trash", comment.id)}</div></article>`,
  )}${queue.length === 0 && html`<p class="mt-3 text-sm leading-relaxed text-muted-foreground">${emptyQueue[state.tab]}</p>`}</div>`;
}

function settingsPanel(state: State): SafeHtml {
  return html`<div class="editor-body grid content-start gap-4"><div><h3 class="text-base font-semibold">Settings and menu</h3><p class="mt-1 text-sm leading-relaxed text-muted-foreground">These apply to every page right away.</p></div>${text("Site title", "site:title", state.title)}${text("Tagline", "site:tagline", state.tagline)}<h4 class="mt-2 text-sm font-semibold">Main menu</h4>${state.menu.map(({ id, label, shown }) => {
    const original = navigation.find((item) => item.id === id)?.label ?? "item";
    return html`<div class="flex items-center gap-3"><input class="editor-check" type="checkbox" aria-label="Show ${label || original}" data-field="menu-shown:${id}"${shown && html` checked`} /><input class="input" type="text" aria-label="Label for ${original}" value="${label}" data-field="menu-label:${id}" /></div>`;
  })}</div>`;
}

/** The EmDash panel while it is open, otherwise the pill that opens it. */
export function editorView(state: State): SafeHtml {
  if (!state.panel) {
    const waiting = unpublishedCount(state);
    const pending = pendingCount(state);
    const label = waiting
      ? `${waiting} unpublished ${waiting === 1 ? "change" : "changes"}`
      : pending
        ? `${pending} ${pending === 1 ? "comment" : "comments"} to review`
        : "EmDash";
    return html`<div class="editor-pill"><button type="button" class="inline-flex items-center gap-2" data-action="${!waiting && pending ? "open-comments" : "open-list"}">${mark}<span>${label}</span>${!waiting && !pending && html`<span class="sr-only">: all content</span>`}</button><button type="button" id="editor-open" data-action="edit-current">Edit<span class="sr-only"> this page</span></button></div>`;
  }
  const panel = { list: listPanel, edit: editPanel, comments: commentsPanel, settings: settingsPanel }[state.panel];
  return html`<section class="editor-panel" aria-label="EmDash editor"><header class="flex items-center gap-2 border-b border-border py-2.5 pl-4 pr-3">${mark}<h2 id="editor-heading" class="flex-1 text-sm font-semibold outline-none" tabindex="-1">EmDash</h2>${state.panel !== "list" && smallButton("open-list", "All content")}<button type="button" class="btn" data-variant="ghost" data-size="icon-sm" aria-label="Close editor" data-action="close-editor">${icon(close)}</button></header>${panel(state)}</section>`;
}
