import { esc } from './dom';

/** Escape text and turn *word* into a highlighted <em>word</em> (gradient text in titles). */
export function rich(text: string): string {
  return esc(text).replace(/\*(.+?)\*/g, '<em>$1</em>');
}

/** Shared section heading block. `split` puts the text beside the title on wide screens. */
export function sectionHead(
  h: { eyebrow: string; title: string; text: string },
  id: string,
  split = true,
): string {
  const text = h.text ? `<p class="section-lead" data-reveal style="--d:.2s">${rich(h.text)}</p>` : '';
  const title = `
    ${h.eyebrow ? `<span class="eyebrow" data-reveal>${esc(h.eyebrow)}</span>` : ''}
    <h2 class="section-title" id="${id}-title" data-reveal style="--d:.1s">${rich(h.title)}</h2>`;
  return split && text
    ? `<div class="section-head section-head--split"><div>${title}</div>${text}</div>`
    : `<div class="section-head">${title}${text}</div>`;
}

/** Escape a value for use inside an HTML attribute. */
export const attr = esc;
