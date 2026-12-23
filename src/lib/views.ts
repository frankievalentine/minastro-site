import { EMDASH_URL, INSTALL_COMMAND, REPO_URL, type Entry } from "../data/content";
import { html, type SafeHtml } from "./html";
import { entryImage, entryPath, entryTitle, idsOf, isLive, shownEntries, type State } from "./state";

export const statusLabel = { active: "Active", wip: "WIP", archived: "Archived" };

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const quietLink = `rounded-sm text-muted-foreground transition-colors hover:text-foreground ${focusRing}`;

export function icon(paths: SafeHtml, size = 16, strokeWidth = "2"): SafeHtml {
  return html`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="shrink-0" aria-hidden="true">${paths}</svg>`;
}

const icons = {
  back: html`<path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path>`,
  cloud: html`<path d="M12 2v20"></path><path d="m17 5-5-3-5 3"></path><path d="m17 19-5 3-5-3"></path><path d="M2 12h20"></path>`,
  database: html`<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"></path><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"></path>`,
  grid: html`<path d="M3 3h7v7H3z"></path><path d="M14 3h7v7h-7z"></path><path d="M14 14h7v7h-7z"></path><path d="M3 14h7v7H3z"></path>`,
  mail: html`<rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>`,
  page: html`<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path>`,
  pen: html`<path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path>`,
  search: html`<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>`,
  send: html`<path d="m22 2-7 20-4-9-9-4Z"></path><path d="M22 2 11 13"></path>`,
};

const badge = (text: string, variant = "outline") =>
  html`<span class="badge text-xs" data-variant="${variant}">${text}</span>`;

const tagsOf = (entry: Entry) => entry.tags.split(",").map((tag) => tag.trim()).filter(Boolean);

const tagList = (entry: Entry) =>
  tagsOf(entry).length > 0 && html`<div class="mt-3 flex flex-wrap gap-1.5">${tagsOf(entry).map((tag) => badge(tag))}</div>`;

const dateOf = (state: State, id: string, entry: Entry) => entry.date ?? (isLive(state, id) ? "Today" : "Draft");

function metaOf(state: State, id: string, entry: Entry): string {
  if (entry.type === "project") return dateOf(state, id, entry);
  const words = entry.content.replace(/^(\$ .*|## |> )/gm, "").trim().split(/\s+/).filter(Boolean).length;
  return `${dateOf(state, id, entry)} · ${Math.max(1, Math.ceil(words / 200))} min read`;
}

function image(id: string, spacing: string, lazy: boolean) {
  const { src, alt } = entryImage(id);
  return html`<img class="content-image ${spacing} aspect-[16/9] w-full rounded-md object-cover" src="${src}" alt="${alt}" width="960" height="540"${lazy && html` loading="lazy"`} />`;
}

const isEditing = (state: State, id: string) => state.panel === "edit" && state.editing === id;

const editTarget = (state: State, id: string) => html`data-entry="${id}"${isEditing(state, id) && html` data-current`}`;

/** A title or description that turns into a text box on the page while it is being edited. */
function editable(state: State, id: string, field: "title" | "description", tag: "h1" | "p", classes: string, shown?: SafeHtml[]) {
  const entry = shownEntries(state)[id] as Entry;
  if (isEditing(state, id)) {
    return html`<textarea class="inline-edit ${classes}" rows="1" aria-label="${field === "title" ? "Title" : "Description"}, on the page" data-field="entry:${field}">
${entry[field]}</textarea>`;
  }
  return tag === "h1"
    ? html`<h1 class="${classes}" tabindex="-1">${entryTitle(entry)}</h1>`
    : html`<p class="${classes}">${shown ?? entry[field]}</p>`;
}

function card(state: State, id: string): SafeHtml {
  const entry = shownEntries(state)[id] as Entry;
  return html`<a href="${entryPath(id, entry)}" ${editTarget(state, id)} class="group block rounded-md ${focusRing}">${entry.image && image(id, "mb-3", true)}<div class="flex flex-wrap items-center gap-2"><h3 class="text-sm font-medium leading-snug wrap-anywhere group-hover:underline">${entryTitle(entry)}</h3>${entry.type === "project" && badge(statusLabel[entry.status ?? "active"])}</div><p class="mt-1 text-sm leading-relaxed text-muted-foreground wrap-anywhere">${entry.description}</p>${entry.type === "post" && html`<p class="mt-2 text-xs text-muted-foreground">${metaOf(state, id, entry)}</p>`}${tagList(entry)}</a>`;
}

const introLinks: Record<string, string> = { minastro: REPO_URL, EmDash: EMDASH_URL };

const linkIntro = (text: string) =>
  text.split(/(\bminastro\b|\bEmDash\b)/).map((part) =>
    Object.hasOwn(introLinks, part)
      ? html`<a href="${introLinks[part]}" target="_blank" rel="noopener noreferrer" class="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground ${focusRing}">${part}</a>`
      : html`${part}`,
  );

const feature = (paths: SafeHtml, title: string, text: SafeHtml) =>
  html`<article class="card"><section class="flex gap-3"><span class="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground" aria-hidden="true">${icon(paths, 16, "1.75")}</span><div><h3 class="text-sm font-semibold text-foreground">${title}</h3><p class="mt-1 text-sm leading-relaxed text-muted-foreground">${text}</p></div></section></article>`;

const homeList = (state: State, key: string, title: string, text: string, href: string, ids: string[]) =>
  html`<section aria-labelledby="${key}-heading" class="card flex h-full flex-col"><header><div class="flex items-baseline justify-between gap-3"><h2 id="${key}-heading">${title}</h2><a href="${href}" class="text-xs ${quietLink}">View all<span class="sr-only"> ${title.toLowerCase()}</span></a></div><p class="mt-1.5">${text}</p></header><section class="flex-1"><ul class="grid gap-8">${ids.map((id) => html`<li>${card(state, id)}</li>`)}</ul></section></section>`;

function homeView(state: State): SafeHtml {
  const entries = shownEntries(state);
  const featured = idsOf(state, entries, "project").filter((id) => entries[id]?.featured);
  return html`<div class="mx-auto max-w-3xl px-6 py-12 md:py-16">
    <header class="mb-12 max-w-2xl">
      <div class="mb-3 flex items-center gap-2">
        <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer" class="badge transition-colors hover:bg-secondary/70 ${focusRing}" data-variant="secondary">minastro</a>
        <a href="${EMDASH_URL}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider ${quietLink}"><img src="https://emdashcms.com/brand/favicon.svg" alt="" class="size-3.5 shrink-0" /><span>EmDash theme</span></a>
      </div>
      <div ${editTarget(state, "home")}>
        ${editable(state, "home", "title", "h1", "text-3xl font-bold tracking-tight text-foreground wrap-anywhere")}
        ${editable(state, "home", "description", "p", "mt-4 max-w-xl text-base leading-relaxed text-muted-foreground wrap-anywhere", linkIntro((entries.home as Entry).description))}
      </div>
      <div class="js-only mt-6 flex flex-wrap gap-3"><button type="button" class="btn" data-action="edit-home">${icon(icons.pen, 15)}Edit this page</button><button type="button" class="btn min-w-44" data-variant="outline" data-action="copy-install"><span aria-live="polite">${state.copied === "yes" ? "Copied" : "Copy install command"}</span></button></div>
      <div role="status">${state.copied === "failed" && html`<p class="mt-3 text-sm leading-relaxed text-muted-foreground">Your browser blocked copying. Select the command instead:</p><code class="mt-2 block rounded-md bg-muted px-3 py-2 text-xs leading-relaxed text-foreground select-all wrap-anywhere">${INSTALL_COMMAND}</code>`}</div>
      <p class="js-only mt-3 text-sm leading-relaxed text-muted-foreground">Edit the intro, posts, projects, and menu. Your changes stay in this tab.</p>
    </header>
    <section aria-labelledby="highlighted-features-heading" class="mt-12">
      <div class="mb-4 max-w-xl"><h2 id="highlighted-features-heading" class="text-xl font-semibold tracking-tight">Highlighted features</h2><p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">A practical publishing foundation, already connected from editing through deployment.</p></div>
      <div class="columns-fit gap-3">
        ${feature(icons.database, "EmDash-managed content", html`Manage posts, projects, menus, settings, and media without moving content into the codebase.`)}
        ${feature(icons.cloud, "One-command Cloudflare setup", html`Provision the required bindings and deploy with <code class="rounded bg-muted px-1 py-0.5 text-xs text-foreground">bun run cloudflare:setup</code>.`)}
        ${feature(icons.search, "Search and RSS", html`Built-in search and an RSS feed keep published work easy to find and follow.`)}
        ${feature(icons.mail, "Opt-in newsletter", html`Add Turnstile-protected signup and Cloudflare email delivery only when the publication needs it.`)}
      </div>
    </section>
    <div class="columns-fit mt-12 gap-8">
      ${homeList(state, "latest-writing", "Latest writing", "Published posts from EmDash, ordered by date.", "/posts", idsOf(state, entries, "post").slice(0, 3))}
      ${homeList(state, "selected-work", "Selected work", "Featured projects from EmDash, ordered by date.", "/projects", featured.slice(0, 3))}
    </div>
    <div class="mt-8 flex flex-wrap gap-3"><a href="/newsletter" class="btn">Subscribe to the newsletter</a><a href="/posts" class="btn" data-variant="outline">Explore example posts</a></div>
  </div>`;
}

function indexView(state: State, type: "post" | "project"): SafeHtml {
  const post = type === "post";
  return html`<div class="mx-auto max-w-2xl px-6 py-12 md:py-16">
    <div class="mb-3 flex items-center gap-2 text-muted-foreground">${icon(post ? icons.page : icons.grid)}<span class="text-xs font-medium uppercase tracking-wider">${post ? "Writing" : "Work"}</span></div>
    <h1 class="mb-2 text-3xl font-bold tracking-tight" tabindex="-1">${post ? "Posts" : "Projects"}</h1>
    <p class="mb-10 text-sm text-muted-foreground">${post ? "Writing on engineering, projects, and ideas worth sharing." : "Things I've built, am building, or have shipped."}</p>
    <ul class="grid gap-4">${idsOf(state, shownEntries(state), type).map((id) => html`<li class="card"><section>${card(state, id)}</section></li>`)}</ul>
    <button type="button" class="js-only btn mt-6" data-variant="outline" data-action="add-${type}">${post ? "New post" : "New project"}</button>
  </div>`;
}

const block = (line: string) => {
  if (line.startsWith("$ ")) return html`<pre tabindex="0">${line.slice(2)}</pre>`;
  if (line.startsWith("## ")) return html`<h2>${line.slice(3)}</h2>`;
  if (line.startsWith("> ")) return html`<blockquote>${line.slice(2)}</blockquote>`;
  return html`<p>${line}</p>`;
};

function commentsView(state: State, post: string): SafeHtml {
  const shown = state.comments.filter((comment) => comment.post === post && comment.status === "approved");
  const count = shown.length === 0 ? "No comments yet" : shown.length === 1 ? "1 Comment" : `${shown.length} Comments`;
  const submitted = state.submittedOn === post;
  return html`<section id="discussion" aria-labelledby="discussion-heading" class="mt-12 border-t border-border pt-8">
    <p class="text-xs font-medium text-muted-foreground">Conversation</p>
    <h2 id="discussion-heading" class="mt-1 text-xl font-semibold tracking-tight">Discussion</h2>
    <p class="mt-1.5 text-sm leading-relaxed text-muted-foreground">Share a question, response, or useful detail about this post.</p>
    <h3 class="mt-6 text-sm font-medium">${count}</h3>
    <ol>${shown.map((comment) => html`<li data-comment="${comment.id}" class="border-b border-border py-5"><div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"><span class="text-sm font-semibold wrap-anywhere">${comment.name}</span><span class="text-xs text-muted-foreground">${comment.date}</span></div><p class="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground wrap-anywhere">${comment.body}</p></li>`)}</ol>
    <div class="js-only card mt-8"><section>
      <h3 class="text-base font-semibold tracking-tight">Leave a comment</h3>
      <p class="mt-1 text-sm leading-relaxed text-muted-foreground">Comments are reviewed before they appear.</p>
      <form class="mt-5 grid justify-items-start gap-4" data-form="comment">
        <div class="columns-fit w-full gap-4">
          <label class="form-row">Name<input class="input" type="text" required maxlength="100" autocomplete="off" value="${state.reply.name}" data-field="reply:name" /></label>
          <label class="form-row">Email<input class="input" type="email" required maxlength="254" autocomplete="off" value="${state.reply.email}" data-field="reply:email" /></label>
        </div>
        <label class="form-row w-full">Comment<textarea class="textarea" required maxlength="5000" rows="4" data-field="reply:body">
${state.reply.body}</textarea></label>
        <button type="submit" class="btn">Post Comment</button>
        <p role="status" class="text-sm">${submitted && "Comment submitted for review"}</p>
        ${submitted && html`<button type="button" class="btn" data-variant="outline" data-size="sm" data-action="open-comments">Now approve it as the site owner</button>`}
      </form>
    </section></div>
  </section>`;
}

function entryView(state: State, id: string): SafeHtml {
  const entry = shownEntries(state)[id] as Entry;
  const post = entry.type === "post";
  const index = html`<a href="${post ? "/posts" : "/projects"}" class="inline-flex min-h-8 items-center gap-1.5 text-sm ${quietLink}">${icon(icons.back, 14)}${post ? "All posts" : "All projects"}</a>`;
  return html`<div class="mx-auto max-w-2xl px-6 py-12 md:py-16">
    <div class="mb-6">${index}</div>
    <article ${editTarget(state, id)}>
      <div class="flex flex-wrap items-center gap-3">${editable(state, id, "title", "h1", "text-3xl font-bold leading-tight tracking-tight text-foreground wrap-anywhere")}${!post && badge(statusLabel[entry.status ?? "active"], "secondary")}</div>
      ${editable(state, id, "description", "p", "mb-4 mt-3 leading-relaxed text-muted-foreground wrap-anywhere")}
      ${entry.image && image(id, "mb-4", false)}
      <p class="text-sm text-muted-foreground">${metaOf(state, id, entry)}</p>
      ${tagList(entry)}
      <div role="separator" class="my-8 border-t border-border"></div>
      <div class="article-prose">${entry.content.split(/\n+/).filter(Boolean).map(block)}</div>
    </article>
    ${post && isLive(state, id) && commentsView(state, id)}
  </div>`;
}

const expectation = (paths: SafeHtml, title: string, text: string) =>
  html`<li class="flex gap-3"><span class="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground" aria-hidden="true">${icon(paths, 16, "1.75")}</span><div><h3 class="text-sm font-medium text-foreground">${title}</h3><p class="mt-0.5 text-sm leading-relaxed text-muted-foreground">${text}</p></div></li>`;

function newsletterView(): SafeHtml {
  return html`<div class="mx-auto w-full max-w-lg px-6 py-12 md:py-16">
    <header class="mb-8 text-center"><div class="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">${icon(icons.mail, 14)}Newsletter</div><h1 class="text-2xl font-bold tracking-tight text-foreground" tabindex="-1">Stay in the loop</h1><p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Occasional notes on engineering, projects, and ideas. No spam.</p></header>
    <p class="mb-4 rounded-md border border-destructive bg-destructive/5 px-3 py-2 text-sm text-destructive"><strong class="font-semibold">Signup is off in this preview.</strong> On your own site, turn it on when you are ready to collect subscribers.</p>
    <section aria-labelledby="signup-heading" class="card"><header><h2 id="signup-heading">Subscribe for new notes</h2><p>Get new writing and project updates in your inbox when there is something useful to share.</p></header><section><div class="grid gap-4"><label class="form-row">Name (optional)<input class="input" type="text" placeholder="Your name" disabled /></label><label class="form-row">Email address<input class="input" type="email" placeholder="you@example.com" disabled /></label><p class="text-xs text-muted-foreground">You can unsubscribe from any email.</p><button type="button" class="btn w-full" disabled>Subscribe${icon(icons.send, 15)}</button><p class="text-center text-xs leading-relaxed text-muted-foreground">By subscribing, you consent to receive this newsletter. Your email is used only for newsletter communications and can be removed at any time.</p></div></section></section>
    <section aria-labelledby="expect-heading" class="card mt-4"><header><h2 id="expect-heading">What to expect</h2></header><section><ul class="grid gap-4">${expectation(icons.pen, "Engineering notes", "Practical notes on building, debugging, and maintaining software.")}${expectation(icons.grid, "Project updates", "Short updates on open-source work, experiments, and useful tools.")}${expectation(icons.mail, "A focused pace", "Occasional delivery, only when there is something worth sending.")}</ul></section></section>
  </div>`;
}

/** The whole main column. The build and the browser both render from here. */
export function mainView(state: State): SafeHtml | null {
  const { route } = state;
  switch (route.page) {
    case "about":
      return homeView(state);
    case "posts":
      return indexView(state, "post");
    case "projects":
      return indexView(state, "project");
    case "news":
      return newsletterView();
    case "entry":
      return entryView(state, route.id);
    case "other":
      return null;
  }
}
