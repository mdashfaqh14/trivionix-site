import './about.css';
import { el, esc } from '../../shared/dom';
import { rich } from '../../shared/text';
import { CHECK } from '../../shared/icons';
import type { SiteConfig } from '../../config/types';

/** About + count-up numbers: content comes from `about` in site.config.ts. */
export function createAbout(site: SiteConfig): HTMLElement {
  const a = site.about;
  const section = el(`
    <section class="section about" id="about" aria-labelledby="about-title">
      <div class="container about__grid">
        <div>
          ${a.eyebrow ? `<span class="eyebrow" data-reveal>${esc(a.eyebrow)}</span>` : ''}
          <h2 class="section-title" id="about-title" data-reveal style="--d:.1s">${rich(a.title)}</h2>
          ${a.text ? `<p class="section-lead" data-reveal style="--d:.2s">${rich(a.text)}</p>` : ''}
          ${
            a.points.length
              ? `<ul class="about__values" data-reveal style="--d:.3s">${a.points.map((v) => `<li>${CHECK}<span>${rich(v)}</span></li>`).join('')}</ul>`
              : ''
          }
        </div>
        <div class="about__stats">
          ${a.numbers
            .map(
              (n, i) => `
            <div class="stat card" data-reveal style="--d:${0.1 + i * 0.1}s">
              <span class="stat__num" data-to="${n.value}" data-suffix="${esc(n.suffix)}">0${esc(n.suffix)}</span>
              <span class="stat__label">${esc(n.label)}</span>
            </div>`,
            )
            .join('')}
        </div>
      </div>
    </section>`);

  const nums = section.querySelectorAll<HTMLElement>('.stat__num');
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      nums.forEach((n) => countUp(n, Number(n.dataset.to), n.dataset.suffix ?? ''));
    },
    { threshold: 0.4 },
  );
  queueMicrotask(() => io.observe(section.querySelector('.about__stats')!));
  return section;
}

function countUp(node: HTMLElement, to: number, suffix: string): void {
  const dur = 1600;
  const start = performance.now();
  const tick = (now: number): void => {
    const t = Math.min(1, (now - start) / dur);
    node.textContent = `${Math.round(to * (1 - Math.pow(1 - t, 3)))}${suffix}`;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
