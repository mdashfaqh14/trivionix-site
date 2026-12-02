/**
 * Types for site.config.ts. Your editor will autocomplete and type-check the config
 * against these, so a typo or a missing field shows up as an error before you build.
 */
import type { IconName } from '../shared/icons';

/** A link: `href` can be a section id like "#services", a page URL or a mailto:. */
export interface Link {
  label: string;
  href: string;
}

/** Ids of the sections you can show. Order them in `sections` below. */
export type SectionId = 'hero' | 'services' | 'work' | 'process' | 'about' | 'testimonials' | 'contact';

export interface BrandConfig {
  name: string;
  tagline: string;
  /** "Designed by …" credit in the footer. Leave empty ('') to hide it. */
  designer: string;
  email: string;
  /** Inline SVG markup for the logo mark (use `currentColor` or explicit fills). Leave empty for none. */
  logoSvg: string;
}

export interface SeoConfig {
  title: string;
  description: string;
}

export interface ThemeConfig {
  /** Page background colour. */
  background: string;
  /** Main accent colour (buttons, highlights, glows) as "r, g, b". */
  accentRgb: string;
  /** Secondary accent (used in gradients) as "r, g, b". */
  accent2Rgb: string;
  /** Text colours. */
  text: string;
  textSoft: string;
  textMuted: string;
  /** Google Fonts: family names exactly as on fonts.google.com. */
  headingFont: string;
  bodyFont: string;
  /** Corner radius for cards, in px. */
  radius: number;
}

export interface BackgroundConfig {
  /** Turn the animated background off to use a plain colour. */
  enabled: boolean;
  /** Unicorn Studio project id (from an embed code: data-us-project="…"). */
  unicornProjectId: string;
  /**
   * Render width used on screens ≥ `desktopBreakpoint`. Unicorn picks its layout from the window width,
   * so rendering narrower than the project's Desktop breakpoint uses its Tablet layout. Set it to 0
   * to always render at the real window width.
   */
  renderWidth: number;
  desktopBreakpoint: number;
}

export interface NavConfig {
  /** Call-to-action button in the top bar. Set to null to hide it. */
  cta: Link | null;
}

export interface Stat {
  value: string;
  label: string;
}

export interface HeroConfig {
  badge: string;
  /** Headline. Wrap a word in *asterisks* to give it the gradient highlight. */
  title: string;
  text: string;
  primaryCta: Link;
  secondaryCta: Link | null;
  stats: Stat[];
}

/** Shared heading block used by most sections. Wrap a word in *asterisks* to highlight it. */
export interface SectionHeading {
  /** Label shown in the top navigation. Leave empty ('') to keep the section out of the menu. */
  navLabel: string;
  eyebrow: string;
  title: string;
  text: string;
}

export interface ServiceItem {
  title: string;
  text: string;
  tags: string[];
  icon: IconName;
}

export interface ProjectItem {
  name: string;
  type: string;
  year: string;
  result: string;
  /** Two colours for the generated cover art. */
  colors: [string, string];
  /** Optional cover image (put the file in /public and write e.g. "/covers/project.jpg"). */
  image?: string;
  href: string;
  /** Card width in the grid. */
  size: 'wide' | 'narrow' | 'half';
}

export interface ProcessStep {
  title: string;
  time: string;
  text: string;
}

export interface AboutNumber {
  /** Number to count up to. */
  value: number;
  /** Text after the number, e.g. "+" or "%". */
  suffix: string;
  label: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  /** Optional photo path (in /public). Initials are shown when empty. */
  photo?: string;
  /** 1–5 */
  rating: number;
}

export interface ContactConfig extends SectionHeading {
  /** Options in the "What do you need?" dropdown. Empty array hides the dropdown. */
  services: string[];
  submitLabel: string;
  /**
   * Where the form is sent. Leave empty ('') for demo mode (the form only shows a thank-you message).
   * Works with form services that accept a JSON POST, e.g. Formspree ("https://formspree.io/f/xxxx").
   */
  endpoint: string;
  successMessage: string;
}

export interface FooterConfig {
  columns: { title: string; links: Link[] }[];
  social: { network: SocialNetwork; href: string }[];
  /** Footer tree image (transparent PNG/WebP in /public). */
  treeImage: string;
  /** Tree width as a fraction of the screen width (0.34 = 34%). */
  treeSize: number;
  /** Glow strength of the footer scene (0 = none, 0.85 = default). */
  bloom: number;
}

export type SocialNetwork = 'instagram' | 'linkedin' | 'x' | 'youtube' | 'tiktok' | 'facebook' | 'github' | 'dribbble';

export interface SiteConfig {
  brand: BrandConfig;
  seo: SeoConfig;
  theme: ThemeConfig;
  background: BackgroundConfig;
  nav: NavConfig;
  /** Sections in page order. Remove an id (or comment it out) to hide that section. */
  sections: SectionId[];
  hero: HeroConfig;
  services: SectionHeading & { items: ServiceItem[] };
  work: SectionHeading & { items: ProjectItem[] };
  process: SectionHeading & { steps: ProcessStep[] };
  about: SectionHeading & { points: string[]; numbers: AboutNumber[] };
  testimonials: SectionHeading & { items: Testimonial[] };
  contact: ContactConfig;
  footer: FooterConfig;
}
