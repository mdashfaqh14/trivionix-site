import './work.css';
import { el, esc } from '../../shared/dom';
import { sectionHead, attr } from '../../shared/text';
import { ARROW_UP_RIGHT } from '../../shared/icons';
import { publicUrl } from '../../shared/assets';
import type { SiteConfig, ProjectItem } from '../../config/types';

/* generated cover art, used when a project has no image */
const art = (p: ProjectItem): string =>
  p.image
    ? `<img class="proj__img" src="${attr(publicUrl(p.image))}" alt="" loading="lazy" />`
    : `<span class="proj__orb"></span><span class="proj__grid"></span><span class="proj__mock"><i></i><i></i><i></i></span>`;

/** Project showcase: content comes from `work` in site.config.ts. */
export function createWork(site: SiteConfig): HTMLElement {
  const w = site.work;
  const items = w.items
    .map(
      (p, i) => `
      <a class="proj proj--${p.size}" href="${attr(p.href)}" data-reveal
         style="--d:${(i % 2) * 0.12}s; --c1:${attr(p.colors[0])}; --c2:${attr(p.colors[1])}">
        <div class="proj__art" aria-hidden="true">${art(p)}</div>
        <div class="proj__meta">
          <div>
            <h3>${esc(p.name)}</h3>
            <p>${[p.type, p.year].filter(Boolean).map(esc).join(' · ')}</p>
          </div>
          ${p.result ? `<span class="proj__result">${esc(p.result)}</span>` : ''}
          <span class="proj__go">${ARROW_UP_RIGHT}</span>
        </div>
      </a>`,
    )
    .join('');

  return el(`
    <section class="section work" id="work" aria-labelledby="work-title">
      <div class="container">
        ${sectionHead(w, 'work')}
        <div class="work__grid">${items}</div>
      </div>
    </section>`);
}
