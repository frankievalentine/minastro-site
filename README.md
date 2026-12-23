# minastro site

The public site for [minastro](https://github.com/frankievalentine/minastro), a personal-site theme for Astro and EmDash. It looks like the theme and lets visitors try editing it: change a page, publish it, add posts and projects, review comments, and rename the menu.

It is a static site. The editor is a preview that runs in the browser, so edits stay in the visitor's tab, nothing is stored or sent, and reloading starts over.

## Commands

```sh
bun install
bun run dev
bun run check
bun run build
```

The production build is written to `dist/`. For Cloudflare Pages, use `bun run build` as the build command and `dist` as the output directory.

## Where things live

- `src/data/content.ts`: every post, project, menu item, and site setting
- `public/images/<slug>.svg`: the featured image for each post and project
- `src/lib/views.ts`: the page templates, used by both the build and the browser
- `src/lib/editor-view.ts`: the editor panel templates
- `src/scripts/preview.ts`: editing, navigation, search, and comments
- `public/_headers` and `public/_redirects`: security headers and old addresses

## Security

Visitors can type into almost everything, so two layers keep that input from running as code:

- `src/lib/html.ts` escapes every value placed in a template. There is no way to insert raw HTML.
- The content security policy in `public/_headers` blocks inline scripts, inline styles, and requests to other sites. `astro.config.mjs` keeps Astro and Vite from inlining code, which the policy would block.

Cloudflare Pages applies `_headers`. `bun run dev` and `bun run preview` do not.
