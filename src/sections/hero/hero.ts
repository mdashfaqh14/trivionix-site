import './hero.css';
import { el, esc } from '../../shared/dom';
import { rich, attr } from '../../shared/text';
import { ARROW_RIGHT } from '../../shared/icons';
import type { SiteConfig } from '../../config/types';

/** Hero: content comes from `hero` in site.config.ts. */
export function createHero(site: SiteConfig): HTMLElement {
  const h = site.hero;
  const secondary = h.secondaryCta
    ? `<a class="btn btn--ghost" href="${attr(h.secondaryCta.href)}">${esc(h.secondaryCta.label)}</a>`
    : '';
  const stats = h.stats.length
    ? `<dl class="hero__stats" data-reveal style="--d:.6s; --cols:${h.stats.length}">
        ${h.stats.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('')}
      </dl>`
    : '';

  return el(`
    <section class="hero" id="hero" aria-labelledby="hero-title">
      <div class="hero__inner container">
        ${h.badge ? `<span class="hero__pill" data-reveal style="--d:.05s"><i></i>${esc(h.badge)}</span>` : ''}
        <h1 class="hero__title" id="hero-title" data-reveal style="--d:.15s">${rich(h.title)}</h1>
        ${h.text ? `<p class="hero__lead" data-reveal style="--d:.3s">${rich(h.text)}</p>` : ''}
        <div class="hero__actions" data-reveal style="--d:.45s">
          <a class="btn btn--primary" href="${attr(h.primaryCta.href)}">${esc(h.primaryCta.label)} ${ARROW_RIGHT}</a>
          ${secondary}
        </div>
        ${stats}
      </div>
      <a class="hero__scroll" href="#${site.sections[1] ?? 'footer'}" aria-label="Scroll down"><span></span></a>
    </section>`);
}
