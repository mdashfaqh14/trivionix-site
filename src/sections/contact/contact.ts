import './contact.css';
import { el, $, esc } from '../../shared/dom';
import { rich, attr } from '../../shared/text';
import { ARROW_RIGHT } from '../../shared/icons';
import type { SiteConfig } from '../../config/types';

/**
 * Contact form: content comes from `contact` in site.config.ts.
 * With `endpoint` empty the form runs in demo mode (validates, shows the thank-you message, sends nothing).
 * With an endpoint it POSTs the fields as JSON (works with Formspree, Getform, Basin, your own API…).
 */
export function createContact(site: SiteConfig): HTMLElement {
  const c = site.contact;
  const serviceField = c.services.length
    ? `<div class="field field--full">
        <label for="c-service">What do you need?</label>
        <select id="c-service" name="service">${c.services.map((s) => `<option>${esc(s)}</option>`).join('')}</select>
      </div>`
    : '';

  const section = el(`
    <section class="section contact" id="contact" aria-labelledby="contact-title">
      <div class="container">
        <div class="contact__panel card" data-reveal>
          <div class="contact__intro">
            ${c.eyebrow ? `<span class="eyebrow">${esc(c.eyebrow)}</span>` : ''}
            <h2 class="section-title" id="contact-title">${rich(c.title)}</h2>
            ${c.text ? `<p class="section-lead">${rich(c.text)}</p>` : ''}
            ${site.brand.email ? `<a class="contact__mail" href="mailto:${attr(site.brand.email)}">${esc(site.brand.email)}</a>` : ''}
          </div>

          <form class="contact__form" novalidate>
            <div class="field">
              <label for="c-name">Your name</label>
              <input id="c-name" name="name" autocomplete="name" required placeholder="Jane Doe" />
            </div>
            <div class="field">
              <label for="c-email">Email</label>
              <input id="c-email" name="email" type="email" autocomplete="email" required placeholder="jane@company.com" />
            </div>
            ${serviceField}
            <div class="field field--full">
              <label for="c-msg">Project details</label>
              <textarea id="c-msg" name="message" rows="4" required placeholder="A few lines about your goals and timeline"></textarea>
            </div>
            <button class="btn btn--primary field--full" type="submit">${esc(c.submitLabel)} ${ARROW_RIGHT}</button>
            <p class="contact__status field--full" role="status" aria-live="polite"></p>
          </form>
        </div>
      </div>
    </section>`);

  const form = $<HTMLFormElement>(section, '.contact__form');
  const status = $(section, '.contact__status');
  const button = $<HTMLButtonElement>(form, 'button[type="submit"]');
  const show = (msg: string, state: 'ok' | 'error' | ''): void => {
    status.textContent = msg;
    status.dataset.state = state;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]'));
    const invalid = fields.filter((f) => !f.checkValidity());
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('is-invalid'));
    invalid.forEach((f) => f.closest('.field')?.classList.add('is-invalid'));
    if (invalid.length) {
      show('Please fill in the highlighted fields.', 'error');
      invalid[0].focus();
      return;
    }

    if (!c.endpoint) {
      show(`${c.successMessage} (Demo mode: set contact.endpoint in site.config.ts to receive messages.)`, 'ok');
      form.reset();
      return;
    }

    button.disabled = true;
    show('Sending…', '');
    try {
      const res = await fetch(c.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      show(c.successMessage, 'ok');
      form.reset();
    } catch (err) {
      console.error('[contact] send failed', err);
      show(`Sorry, the message could not be sent. Please email us at ${site.brand.email}.`, 'error');
    } finally {
      button.disabled = false;
    }
  });
  return section;
}
