/**
 * Builds the page from src/config/site.config.ts.
 * You normally don't need to edit this file: change the config instead.
 */
import './styles/global.css';
import site from './config/site.config';
import type { SectionId, SiteConfig } from './config/types';
import { applyTheme } from './shared/theme';
import { initReveal } from './shared/reveal';
import { createBackground } from './sections/background/background';
import { createNavbar } from './sections/navbar/navbar';
import { createHero } from './sections/hero/hero';
import { createServices } from './sections/services/services';
import { createWork } from './sections/work/work';
import { createProcess } from './sections/process/process';
import { createAbout } from './sections/about/about';
import { createTestimonials } from './sections/testimonials/testimonials';
import { createContact } from './sections/contact/contact';
import { createFooter } from './sections/footer/footer';

/** Section id → the function that builds it. Add your own section here (see README). */
const SECTIONS: Record<SectionId, (site: SiteConfig) => HTMLElement> = {
  hero: createHero,
  services: createServices,
  work: createWork,
  process: createProcess,
  about: createAbout,
  testimonials: createTestimonials,
  contact: createContact,
};

const app = document.getElementById('app');
if (!app) throw new Error('#app not found');

applyTheme(site);
document.body.prepend(createBackground(site.background, site.theme.background));

const main = document.createElement('main');
for (const id of new Set(site.sections)) main.append(SECTIONS[id](site));

app.append(createNavbar(site), main, createFooter(site));
initReveal(app);
