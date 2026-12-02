import './navbar.css';
import { el, $, esc } from '../../shared/dom';
import { attr } from '../../shared/text';
import type { SiteConfig, SectionId } from '../../config/types';

/** Menu links = every enabled section that has a `navLabel` in site.config.ts. */
function navLinks(site: SiteConfig): { id: SectionId; label: string }[] {
  return site.sections
    .filter((id): id is Exclude<SectionId, 'hero'> => id !== 'hero')
    .map((id) => ({ id, label: site[id].navLabel }))
    .filter((l) => l.label.trim() !== '');
}

export function createNavbar(site: SiteConfig): HTMLElement {
  const links = navLinks(site);
  const cta = site.nav.cta ? `<a class="btn btn--primary nav__cta" href="${attr(site.nav.cta.href)}">${esc(site.nav.cta.label)}</a>` : '';

  const nav = el(`
    <header class="nav" id="top">
      <div class="nav__bar container">
        <a class="nav__logo" href="#top" aria-label="${attr(site.brand.name)} home">${site.brand.logoSvg}<span>${esc(site.brand.name)}</span></a>
        <nav class="nav__menu" aria-label="Main">
          <ul class="nav__links">${links.map((l) => `<li><a href="#${l.id}" data-nav="${l.id}">${esc(l.label)}</a></li>`).join('')}</ul>
          ${cta}
        </nav>
        <button class="nav__toggle" type="button" aria-label="Open menu" aria-expanded="false">
          <span></span><span></span>
        </button>
      </div>
    </header>`);

  const toggle = $<HTMLButtonElement>(nav, '.nav__toggle');
  const setOpen = (open: boolean): void => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });

  /* glass background once the page is scrolled */
  const onScroll = (): void => {
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* highlight the link of the section currently on screen */
  queueMicrotask(() => {
    const anchors = new Map(Array.from(nav.querySelectorAll<HTMLAnchorElement>('[data-nav]'), (a) => [a.dataset.nav!, a]));
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          anchors.forEach((a, id) => a.classList.toggle('is-active', id === en.target.id));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    links.forEach((l) => {
      const sec = document.getElementById(l.id);
      if (sec) io.observe(sec);
    });
  });

  return nav;
}
