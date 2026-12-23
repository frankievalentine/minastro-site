import type { SafeHtml } from "./html";

/**
 * Updates `target` to match `markup` while keeping existing elements, so focus,
 * the text cursor, and scroll positions survive a re-render on every keystroke.
 */
export function morph(target: Element, markup: SafeHtml): void {
  const template = document.createElement("template");
  template.innerHTML = markup.toString();
  morphChildren(target, template.content);
}

function morphChildren(target: Node, source: Node): void {
  const next = [...source.childNodes];
  const current = [...target.childNodes];
  next.forEach((node, index) => {
    const existing = current[index];
    if (!existing) target.appendChild(node);
    else if (existing.nodeName !== node.nodeName) target.replaceChild(node, existing);
    else if (existing instanceof Element && node instanceof Element) morphElement(existing, node);
    else if (existing.nodeValue !== node.nodeValue) existing.nodeValue = node.nodeValue;
  });
  for (const extra of current.slice(next.length)) extra.remove();
}

function morphElement(target: Element, source: Element): void {
  // The textarea height set for browsers without `field-sizing` lives in `style`.
  for (const { name } of [...target.attributes]) {
    if (name !== "style" && !source.hasAttribute(name)) target.removeAttribute(name);
  }
  for (const { name, value } of source.attributes) {
    if (target.getAttribute(name) !== value) target.setAttribute(name, value);
  }
  if (target instanceof HTMLTextAreaElement) {
    const { value } = source as HTMLTextAreaElement;
    if (target.value !== value) target.value = value;
    return;
  }
  morphChildren(target, source);
  if (target instanceof HTMLInputElement) {
    if (target.type === "checkbox") target.checked = source.hasAttribute("checked");
    else if (target.value !== (source.getAttribute("value") ?? "")) target.value = source.getAttribute("value") ?? "";
  }
  if (target instanceof HTMLSelectElement) target.value = (source as HTMLSelectElement).value;
}
