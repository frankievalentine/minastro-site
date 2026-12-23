import { imageAlt, navigation, seed, site, type Entry } from "../data/content";

export type NavId = (typeof navigation)[number]["id"];
export type CommentStatus = "pending" | "approved" | "spam" | "trash";
export type Route = { page: NavId | "other" } | { page: "entry"; id: string };

export interface Comment {
  id: string;
  post: string;
  name: string;
  email: string;
  body: string;
  status: CommentStatus;
  date: string;
}

export interface State {
  route: Route;
  /** What visitors see. */
  live: Record<string, Entry>;
  /** What the owner sees in the editor. */
  draft: Record<string, Entry>;
  order: string[];
  added: number;
  panel: null | "list" | "edit" | "comments" | "settings";
  editing: string;
  justPublished: string | null;
  comments: Comment[];
  tab: CommentStatus;
  reply: { name: string; email: string; body: string };
  /** The post whose comment form just submitted. */
  submittedOn: string | null;
  title: string;
  tagline: string;
  menu: { id: NavId; label: string; shown: boolean }[];
  copied: "" | "yes" | "failed";
}

export function freshState(route: Route): State {
  return {
    route,
    live: seed,
    draft: seed,
    order: Object.keys(seed),
    added: 0,
    panel: null,
    editing: "home",
    justPublished: null,
    comments: [],
    tab: "pending",
    reply: { name: "", email: "", body: "" },
    submittedOn: null,
    title: site.title,
    tagline: site.tagline,
    menu: navigation.map(({ id, label }) => ({ id, label, shown: true })),
    copied: "",
  };
}

export const isLive = (state: State, id: string): boolean => Object.hasOwn(state.live, id);

export const isDirty = (state: State, id: string): boolean =>
  state.live[id] !== state.draft[id] && JSON.stringify(state.live[id]) !== JSON.stringify(state.draft[id]);

/** The owner sees drafts while the editor is open. Visitors see published entries. */
export const shownEntries = (state: State): Record<string, Entry> => (state.panel ? state.draft : state.live);

export const idsOf = (state: State, entries: Record<string, Entry>, type: Entry["type"]): string[] =>
  state.order.filter((id) => Object.hasOwn(entries, id) && entries[id]?.type === type);

export const entryTitle = (entry: Entry): string => entry.title.trim() || "Untitled";

export const pendingCount = (state: State): number => state.comments.filter(({ status }) => status === "pending").length;

export const unpublishedCount = (state: State): number =>
  state.order.filter((id) => Object.hasOwn(state.draft, id) && isDirty(state, id)).length;

/** Entries added in the preview have no page of their own, so their address is a hash on the index. */
export function entryPath(id: string, entry: Entry): string {
  const index = entry.type === "post" ? "/posts" : "/projects";
  return Object.hasOwn(seed, id) ? `${index}/${id}` : `${index}#${id}`;
}

export function entryImage(id: string): { src: string; alt: string } {
  return Object.hasOwn(imageAlt, id)
    ? { src: `/images/${id}.svg`, alt: imageAlt[id] ?? "" }
    : { src: "/images/new-entry.svg", alt: "A low sun over calm water" };
}

/** Maps an address to a view, or null when the preview does not own that address. */
export function parseRoute(url: URL, entries: Record<string, Entry>): Route | null {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const id = url.hash.slice(1);
  if (path === "/posts" || path === "/projects") {
    const type = path === "/posts" ? "post" : "project";
    if (Object.hasOwn(entries, id) && entries[id]?.type === type) return { page: "entry", id };
  }
  const section = navigation.find(({ href }) => href === path);
  if (section) return { page: section.id };
  const [, index, slug = "", ...rest] = path.split("/");
  const type = index === "posts" ? "post" : index === "projects" ? "project" : null;
  if (!type || rest.length || !Object.hasOwn(seed, slug) || seed[slug]?.type !== type) return null;
  return { page: "entry", id: slug };
}

export function sectionOf(state: State): NavId | null {
  const { route } = state;
  if (route.page === "other") return null;
  if (route.page !== "entry") return route.page;
  return (state.draft[route.id] ?? state.live[route.id])?.type === "project" ? "projects" : "posts";
}
