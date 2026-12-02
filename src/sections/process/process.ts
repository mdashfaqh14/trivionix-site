import './process.css';
import { el, esc } from '../../shared/dom';
import { rich, sectionHead } from '../../shared/text';
import type { SiteConfig } from '../../config/types';

/** Timeline: content comes from `process` in site.config.ts. */
export function createProcess(site: SiteConfig): HTMLElement {
  const p = site.process;
  const steps = p.steps
    .map(
      (s, i) => `
      <li class="step" data-reveal style="--d:${i * 0.12}s">
        <span class="step__dot" aria-hidden="true"></span>
        ${s.time ? `<span class="step__time">${esc(s.time)}</span>` : ''}
        <h3><span>${String(i + 1).padStart(2, '0')}</span>${esc(s.title)}</h3>
        <p>${rich(s.text)}</p>
      </li>`,
    )
    .join('');

  const section = el(`
    <section class="section process" id="process" aria-labelledby="process-title">
      <div class="container">
        ${sectionHead(p, 'process', false)}
        <ol class="process__line" style="--steps:${p.steps.length}">${steps}</ol>
      </div>
    </section>`);

  /* fill the timeline as the section scrolls through the viewport */
  const line = section.querySelector<HTMLElement>('.process__line')!;
  const update = (): void => {
    const r = line.getBoundingClientRect();
    const v = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height));
    line.style.setProperty('--fill', v.toFixed(3));
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  queueMicrotask(update);
  return section;
}
