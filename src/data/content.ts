export type EntryStatus = "active" | "wip" | "archived";

export interface Entry {
  type: "home" | "post" | "project";
  title: string;
  description: string;
  /** One block per line: "## " starts a heading, "> " a quote, "$ " a command. */
  content: string;
  /** Comma-separated, exactly as typed in the editor. */
  tags: string;
  image: boolean;
  date?: string;
  status?: EntryStatus;
  featured?: boolean;
}

export const REPO_URL = "https://github.com/frankievalentine/minastro";
export const EMDASH_URL = "https://emdashcms.com/";
export const INSTALL_COMMAND = "bun create astro@latest my-site --template github:frankievalentine/minastro --no-ai";

export const site = {
  title: "minastro",
  tagline: "Personal-site theme",
  description:
    "A personal-site theme built with Astro and EmDash. Publish posts and projects from a built-in admin, and deploy the whole site to Cloudflare.",
  avatar: "/favicon.svg",
};

export const navigation = [
  { id: "about", label: "About", href: "/" },
  { id: "posts", label: "Posts", href: "/posts" },
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "news", label: "Newsletter", href: "/newsletter" },
] as const;

/** Published entries, keyed by URL slug and listed newest first. */
export const seed: Record<string, Entry> = {
  home: {
    type: "home",
    title: "A focused home for your work.",
    description:
      "minastro is a quiet, responsive starter for publishing thoughtful posts and showing the projects behind them. EmDash is the source of truth for content, and the complete site deploys directly to Cloudflare.",
    content: "",
    tags: "",
    image: false,
  },
  "set-up-your-own-site": {
    type: "post",
    title: "Set up your own site",
    date: "December 16, 2026",
    description: "From an empty folder to a site on your own domain, in three steps.",
    tags: "Guide",
    image: true,
    content: [
      "You can have the whole site, admin included, running on your own machine before you decide anything about hosting. You need Bun and a recent version of Node.js.",
      "## 1. Create the project",
      "This copies the theme into a folder you own. Nothing links back to the original, so change whatever you like.",
      "$ bun create astro@latest my-site --template github:frankievalentine/minastro --no-ai",
      "## 2. Run it locally",
      "The first run opens a setup page where you create your account and choose whether to start with sample content. No Cloudflare account is needed.",
      "$ cd my-site && bun install && bun run cf:dev",
      "## 3. Put it online",
      "You need a Cloudflare account and a domain that uses it for DNS. The setup command prints one plan and creates nothing until you approve it.",
      "$ bun run cloudflare:setup",
      "## Before you share it",
      "A new site is hidden from search engines, though anyone with the address can open it. When your content is ready, open Settings in the admin and select Go live.",
    ].join("\n"),
  },
  "how-comments-work": {
    type: "post",
    title: "How comments work",
    date: "December 9, 2026",
    description: "Readers can reply to any post. You decide what appears.",
    tags: "Guide",
    image: true,
    content: [
      "A comment section is only as good as the attention it gets. This one is built so that a few minutes a week is enough.",
      "## Every comment waits",
      "Nothing a visitor writes appears until you approve it. An email address is easy to fake, so using a familiar one does not skip the queue.",
      "## Readers keep it simple",
      "They need a name and an email address, not an account. The email address is never shown on the page.",
      "## Old posts go quiet",
      "Comments close 90 days after a post is published, so an old thread does not need watching forever. You can change the limit or turn comments off.",
      "Try it below. Leave a comment, then open the editor and approve it.",
    ].join("\n"),
  },
  "designing-a-calmer-publishing-workflow": {
    type: "post",
    title: "Designing a calmer publishing workflow",
    date: "November 24, 2026",
    description: "Drafts, revisions, and scheduling, and why saving should never feel risky.",
    tags: "Workflow",
    image: true,
    content: [
      "Most publishing mistakes happen in the gap between saving and publishing. If one button does both, every small edit is a public act, so you either edit less or worry more.",
      "Here they are separate. Saving keeps a draft that only you can see. Publishing is a second, deliberate step.",
      "## Edit a live post without breaking it",
      "Change a published post and visitors keep reading the old version until you publish the new one. You can leave a rewrite half finished for a week.",
      "## Go back when you need to",
      "Each saved version stays in the revision history. Restoring one makes a new draft from it, so looking backward never erases what you have now.",
      "## Write on Sunday, publish on Tuesday",
      "Schedule a post and it goes live on its own. The best time to finish something is rarely the best time to share it.",
      "> Saving should feel like putting down a pen. Publishing should feel like mailing a letter.",
    ].join("\n"),
  },
  "what-belongs-on-a-personal-site": {
    type: "post",
    title: "What belongs on a personal site",
    date: "November 10, 2026",
    description: "Four rooms are enough. The hard part is deciding what goes in each one.",
    tags: "Notes",
    image: true,
    content: [
      "A personal site is easier to plan as a small house than as a brand. You need a few rooms, each with a clear purpose, and a front door that does not make people guess.",
      "## About",
      "Say who you are, what you do, and how to reach you. Two short paragraphs do more than a long timeline.",
      "## Work",
      "Pick three projects, not twelve. For each one, explain what it is, who it helps, and what you would do differently now.",
      "## Writing",
      "Write down the things you have explained more than twice. Someone will search for exactly that sentence.",
      "## Notes",
      "Leave space for things that are too small to be articles. This is the room you will use most.",
      "Skip the skill bars, the visitor counter, and the page that says more is coming soon. An empty room makes the whole house feel unfinished.",
    ].join("\n"),
  },
  "publish-before-it-feels-finished": {
    type: "post",
    title: "Publish before it feels finished",
    date: "October 27, 2026",
    description: "Waiting for perfect is a way of not publishing. Try good and dated instead.",
    tags: "Notes, Writing",
    image: true,
    content: [
      "There is a folder on most computers full of posts that are nearly done. They are rarely missing a paragraph. They are missing permission.",
      "The web is unusually forgiving about this. A printed page is final, but a post can be corrected the same afternoon. Put a date on it, and readers will understand that it is what you knew at the time.",
      "## A smaller bar",
      "Before publishing, ask three questions. Is it true? Is it useful to one person I can picture? Did I say the main thing in the first two sentences?",
      "If all three are yes, it is ready. The rest is polish, and polish can happen in public.",
    ].join("\n"),
  },
  "minastro": {
    type: "project",
    title: "minastro",
    date: "December 2026",
    description: "A personal-site theme with a real editor built in. You are looking at it.",
    tags: "Astro, EmDash, Cloudflare",
    image: true,
    status: "active",
    featured: true,
    content: [
      "Most personal-site themes ask you to write in a code editor and publish with Git. minastro starts from the other end: sign in, write, and press Publish.",
      "## What you get",
      "Posts, projects, custom pages, search, an RSS feed, comments, and an optional newsletter, in a layout that stays out of the way.",
      "## How it is built",
      "Astro renders the pages and EmDash manages the content. Everything runs in your own Cloudflare account, so your writing sits in a database you control.",
    ].join("\n"),
  },
  "walking-maps": {
    type: "project",
    title: "Walking maps",
    date: "September 2026",
    description: "Hand-picked local walks, drawn as contour maps you can print or carry offline.",
    tags: "Maps, TypeScript",
    image: true,
    status: "active",
    featured: true,
    content: [
      "Navigation apps are good at the fastest route and bad at the nicest one. Walking maps is a small collection of the second kind.",
      "Each walk is one page: a contour map, the distance, the climb, and a note about where to stop. Pages are saved on your phone the first time you open them, because the best paths tend to have the worst signal.",
      "## What is next",
      "Printable sheets that fold into a pocket, and a way to mark a path as muddy.",
    ].join("\n"),
  },
  "release-notes-dashboard": {
    type: "project",
    title: "Release notes dashboard",
    date: "August 2026",
    description: "Turns a month of merged changes into notes that customers can read.",
    tags: "TypeScript, GitHub",
    image: true,
    status: "wip",
    featured: true,
    content: [
      "Release notes are usually written at the worst moment, by whoever is still awake. This dashboard gathers the raw material earlier.",
      "It groups merged changes into added, fixed, and internal, then drafts a plain sentence for each one. A person edits the result and decides what ships.",
      "## Still in progress",
      "Grouping works well. Working out which changes a customer would care about is the hard part, and it is what I am building now.",
    ].join("\n"),
  },
  "reading-log": {
    type: "project",
    title: "Reading log",
    date: "March 2026",
    description: "Two years of tracking books, and the reason I stopped.",
    tags: "Data",
    image: true,
    status: "archived",
    featured: false,
    content: [
      "It began as a list, then became a chart, then a goal. By the second year I was choosing shorter books to keep the line going up.",
      "The log is archived, but the list is still here. What I kept is the habit it replaced: one paragraph per book, written the day I finish it.",
    ].join("\n"),
  },
};

export const imageAlt: Record<string, string> = {
  "set-up-your-own-site": "A terminal window with the three setup commands",
  "how-comments-work": "Three overlapping speech bubbles",
  "designing-a-calmer-publishing-workflow": "Two marked-up drafts beside a finished, published page",
  "what-belongs-on-a-personal-site": "A floor plan with rooms labeled Writing, Work, About, and Notes",
  "publish-before-it-feels-finished": "The sentence Wait until it is perfect, edited in red to say Publish when it is good",
  "minastro": "The minastro asterisk built from white dots on black",
  "release-notes-dashboard": "A branching commit graph feeding a list of release notes",
  "reading-log": "Two shelves of colorful book spines",
  "walking-maps": "A contour map with a dashed walking route between two markers",
};
