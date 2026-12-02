import './testimonials.css';
import { el, esc } from '../../shared/dom';
import { sectionHead, attr } from '../../shared/text';
import { publicUrl } from '../../shared/assets';
import type { SiteConfig, Testimonial } from '../../config/types';

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const avatar = (q: Testimonial): string =>
  q.photo
    ? `<img class="quote__avatar" src="${attr(publicUrl(q.photo))}" alt="" loading="lazy" />`
    : `<span class="quote__avatar" aria-hidden="true">${esc(initials(q.name))}</span>`;

/** Client quotes: content comes from `testimonials` in site.config.ts. */
export function createTestimonials(site: SiteConfig): HTMLElement {
  const t = site.testimonials;
  return el(`
    <section class="section testimonials" id="testimonials" aria-labelledby="testimonials-title">
      <div class="container">
        ${sectionHead(t, 'testimonials', false)}
        <div class="quotes">
          ${t.items
            .map((q, i) => {
              const stars = Math.max(0, Math.min(5, Math.round(q.rating)));
              return `
            <figure class="quote card" data-reveal style="--d:${i * 0.12}s">
              ${stars ? `<div class="quote__stars" aria-label="${stars} out of 5 stars">${'★'.repeat(stars)}</div>` : ''}
              <blockquote>“${esc(q.quote)}”</blockquote>
              <figcaption>
                ${avatar(q)}
                <span><strong>${esc(q.name)}</strong><small>${esc(q.role)}</small></span>
              </figcaption>
            </figure>`;
            })
            .join('')}
        </div>
      </div>
    </section>`);
}
