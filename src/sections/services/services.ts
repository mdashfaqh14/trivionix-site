import './services.css';
import { el, esc } from '../../shared/dom';
import { rich, sectionHead } from '../../shared/text';
import { icon } from '../../shared/icons';
import type { SiteConfig } from '../../config/types';

/** Services grid: content comes from `services` in site.config.ts. */
export function createServices(site: SiteConfig): HTMLElement {
  const s = site.services;
  const cards = s.items
    .map(
      (item, i) => `
      <article class="svc card" data-reveal style="--d:${(i % 3) * 0.1}s">
        <span class="svc__num">${String(i + 1).padStart(2, '0')}</span>
        <div class="svc__icon">${icon(item.icon)}</div>
        <h3>${esc(item.title)}</h3>
        <p>${rich(item.text)}</p>
        ${item.tags.length ? `<ul class="svc__tags">${item.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      </article>`,
    )
    .join('');

  const section = el(`
    <section class="section services" id="services" aria-labelledby="services-title">
      <div class="container">
        ${sectionHead(s, 'services')}
        <div class="services__grid">${cards}</div>
      </div>
    </section>`);

  /* cursor-follow glow inside each card */
  section.querySelectorAll<HTMLElement>('.svc').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--px', `${e.clientX - r.left}px`);
      card.style.setProperty('--py', `${e.clientY - r.top}px`);
    });
  });
  return section;
}
