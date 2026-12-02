import type { SiteConfig } from '../config/types';

/** Apply the config's theme (CSS variables), fonts and SEO tags to the document. */
export function applyTheme(site: SiteConfig): void {
  const t = site.theme;
  const root = document.documentElement.style;
  root.setProperty('--bg', t.background);
  root.setProperty('--text', t.text);
  root.setProperty('--soft', t.textSoft);
  root.setProperty('--muted', t.textMuted);
  root.setProperty('--glow', t.accentRgb);
  root.setProperty('--blue', t.accent2Rgb);
  root.setProperty('--radius', `${t.radius}px`);
  root.setProperty('--serif', `'${t.headingFont}', Georgia, serif`);
  root.setProperty('--sans', `'${t.bodyFont}', system-ui, -apple-system, 'Segoe UI', sans-serif`);

  /* Google Fonts for the chosen families */
  const fam = (name: string, spec: string): string => `family=${name.trim().replace(/ /g, '+')}${spec}`;
  const href =
    'https://fonts.googleapis.com/css2?' +
    [fam(t.headingFont, ':ital,wght@0,400;0,500;1,400'), fam(t.bodyFont, ':wght@300;400;500')].join('&') +
    '&display=swap';
  let link = document.getElementById('theme-fonts') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = 'theme-fonts';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  link.href = href;

  /* SEO */
  document.title = site.seo.title;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'description';
    document.head.appendChild(meta);
  }
  meta.content = site.seo.description;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', t.background);
}
