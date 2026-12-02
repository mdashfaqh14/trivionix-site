import './footer.css';
import { el, $, esc } from '../../shared/dom';
import { attr } from '../../shared/text';
import { SOCIAL_ICONS } from '../../shared/icons';
import { mountFooterScene } from './scene';
import type { SiteConfig } from '../../config/types';

/** Tree footer: links, social icons and scene settings come from `footer` in site.config.ts. */
export function createFooter(site: SiteConfig): HTMLElement {
  const f = site.footer;
  const b = site.brand;

  const cols = f.columns
    .map(
      (g, i) => `
      <div class="ft-col ft-rise" style="--d:${0.2 + i * 0.1}s"><h4>${esc(g.title)}</h4><ul>
        ${g.links.map((l) => `<li><a href="${attr(l.href)}">${esc(l.label)}</a></li>`).join('')}
      </ul></div>`,
    )
    .join('');

  const social = f.social
    .filter((s) => SOCIAL_ICONS[s.network])
    .map((s) => `<a href="${attr(s.href)}" aria-label="${attr(s.network)}" target="_blank" rel="noopener">${SOCIAL_ICONS[s.network]}</a>`)
    .join('');

  const footer = el(`
    <footer class="footer" id="footer">
      <canvas class="ft-scene" aria-hidden="true"></canvas>
      <div class="ft-hint" hidden></div>
      <div class="ft-content">
        <div class="ft-top">
          <div class="ft-brand">
            <a class="ft-logo ft-rise" href="#top" style="--d:.05s" aria-label="${attr(b.name)}">${b.logoSvg}${esc(b.name)}</a>
            ${b.tagline ? `<p class="ft-tagline ft-rise" style="--d:.15s">${esc(b.tagline)}</p>` : ''}
            ${social ? `<div class="ft-social ft-rise" style="--d:.25s">${social}</div>` : ''}
          </div>
          <nav class="ft-cols" aria-label="Footer" style="--cols:${Math.max(1, f.columns.length)}">${cols}</nav>
        </div>
        <div class="ft-divider ft-rise" style="--d:.5s"></div>
        <div class="ft-bottom ft-rise" style="--d:.55s">
          <span>${b.designer ? `Designed by ${esc(b.designer)}` : ''}</span>
          <span>${esc(b.name)} ©${new Date().getFullYear()}. All Rights Reserved</span>
        </div>
      </div>
    </footer>`);

  /* magnetic social icons */
  footer.querySelectorAll<HTMLAnchorElement>('.ft-social a').forEach((a) => {
    a.addEventListener('pointermove', (e) => {
      const r = a.getBoundingClientRect();
      a.style.setProperty('--tx', `${((e.clientX - r.left - r.width / 2) * 0.35).toFixed(1)}px`);
      a.style.setProperty('--ty', `${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px`);
    });
    a.addEventListener('pointerleave', () => {
      a.style.setProperty('--tx', '0px');
      a.style.setProperty('--ty', '0px');
    });
  });

  /* play the text intro when the footer scrolls into view */
  new IntersectionObserver(
    ([en], io) => {
      if (en.isIntersecting) {
        footer.classList.add('is-in');
        io.disconnect();
      }
    },
    { threshold: 0.15 },
  ).observe(footer);

  /* the WebGL scene needs the element in the DOM, so mount it once main.ts has appended it */
  queueMicrotask(() =>
    mountFooterScene(
      {
        footer,
        canvas: $<HTMLCanvasElement>(footer, '.ft-scene'),
        divider: $(footer, '.ft-divider'),
        hint: $(footer, '.ft-hint'),
      },
      { treeSrc: f.treeImage, treeSize: f.treeSize, bloom: f.bloom },
    ),
  );
  return footer;
}
