/** Markup that is safe to insert into a page. Only the `html` tag creates it. */
class SafeHtml {
  readonly #markup: string;

  constructor(markup: string) {
    this.#markup = markup;
  }

  toString(): string {
    return this.#markup;
  }
}

export type { SafeHtml };

type HtmlValue = SafeHtml | string | number | false | null | undefined | HtmlValue[];

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function render(value: HtmlValue): string {
  if (value === false || value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(render).join("");
  if (value instanceof SafeHtml) return value.toString();
  return String(value).replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

/**
 * Builds markup from a template literal and escapes every interpolated value.
 * Visitors type into this page, so there is deliberately no way to opt out.
 * Attribute values must be quoted, and URLs must never come from visitor text.
 */
export function html(strings: TemplateStringsArray, ...values: HtmlValue[]): SafeHtml {
  return new SafeHtml(strings.reduce((markup, part, index) => markup + render(values[index - 1]) + part));
}
