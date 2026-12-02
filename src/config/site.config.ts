/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  SITE CONFIG: edit this one file to make the template your own.       ║
 * ║  Every text, link, colour, font and section on the page comes from    ║
 * ║  here. Save, and the dev server (npm run dev) updates instantly.      ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 *
 * Tips
 *  - Wrap a word in *asterisks* in any title to give it the gradient highlight.
 *  - Links: "#services" jumps to a section, "https://…" opens a page, "mailto:…" opens email.
 *  - Images go in the /public folder and are referenced as "/my-image.jpg".
 *  - Remove an id from `sections` to hide that section (and its menu link).
 */
import type { SiteConfig } from './types';

const site: SiteConfig = {
  /* ───────────────────────── Brand ───────────────────────── */
  brand: {
    name: 'Trivionix',
    tagline: 'Trivionix builds smart digital products that help businesses grow faster.',
    designer: 'Md Ashfaq',
    email: 'hello@trivionix.com',
    logoSvg: `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="16" fill="#fff"/>
        <g fill="#060607">
          <circle cx="16" cy="8.6" r="3.6"/><circle cx="10.6" cy="11.6" r="3.4"/><circle cx="21.4" cy="11.6" r="3.4"/>
          <circle cx="8.6" cy="16" r="2.6"/><circle cx="23.4" cy="16" r="2.6"/><circle cx="16" cy="13" r="4"/>
        </g>
        <path d="M16 14v11M16 22l-4-3M16 20l4-3" stroke="#060607" stroke-width="1.9" stroke-linecap="round" fill="none"/>
        <path d="M11 26.5h10" stroke="#060607" stroke-width="1.9" stroke-linecap="round"/>
      </svg>`,
  },

  seo: {
    title: 'Trivionix — Digital products that grow with you',
    description: 'Trivionix designs and builds websites, apps and AI solutions for ambitious teams.',
  },

  /* ───────────────────────── Look & feel ───────────────────────── */
  theme: {
    background: '#060607',
    accentRgb: '52, 235, 176', // mint
    accent2Rgb: '79, 180, 255', // blue
    text: '#ffffff',
    textSoft: '#b9b9bf',
    textMuted: '#9b9ba2',
    headingFont: 'Newsreader',
    bodyFont: 'Inter',
    radius: 18,
  },

  background: {
    enabled: true,
    unicornProjectId: '1bY8o6HVTI1oxJxuCJEG', // from https://www.aura.build/component/C57A1CA
    renderWidth: 980,
    desktopBreakpoint: 992,
  },

  nav: {
    cta: { label: 'Start a project', href: '#contact' },
  },

  /* ───────────────────────── Sections (page order) ───────────────────────── */
  sections: ['hero', 'services', 'work', 'process', 'about', 'testimonials', 'contact'],

  hero: {
    badge: 'AI-powered digital studio',
    title: 'We build digital products that *grow* with your business.',
    text: 'Trivionix designs and engineers websites, apps and AI tools for ambitious teams — from first idea to launch and beyond.',
    primaryCta: { label: 'Start a project', href: '#contact' },
    secondaryCta: { label: 'See our work', href: '#work' },
    stats: [
      { value: '120+', label: 'Products launched' },
      { value: '40+', label: 'Happy clients' },
      { value: '98%', label: 'Client retention' },
    ],
  },

  services: {
    navLabel: 'Services',
    eyebrow: 'What we do',
    title: 'Everything you need to *launch* and grow.',
    text: 'One team for strategy, design, engineering and AI — so your product moves from idea to market without hand-offs.',
    items: [
      { icon: 'code', title: 'Web Development', text: 'Fast, accessible websites and web apps built on modern stacks that scale with your traffic.', tags: ['TypeScript', 'React', 'Next.js'] },
      { icon: 'ai', title: 'AI Solutions', text: 'Chatbots, smart search and automations that put your company knowledge to work.', tags: ['LLMs', 'RAG', 'Automation'] },
      { icon: 'mobile', title: 'Mobile Apps', text: 'Native-feeling iOS and Android apps from one codebase, designed for daily use.', tags: ['iOS', 'Android', 'React Native'] },
      { icon: 'design', title: 'UI/UX Design', text: 'Research-led product design, design systems and prototypes users understand instantly.', tags: ['Figma', 'Design systems', 'Prototyping'] },
      { icon: 'cloud', title: 'Cloud & DevOps', text: 'Reliable infrastructure, CI/CD pipelines and monitoring so you ship with confidence.', tags: ['AWS', 'Docker', 'CI/CD'] },
      { icon: 'growth', title: 'Growth & SEO', text: 'Analytics, SEO and conversion work that turns visitors into customers.', tags: ['SEO', 'Analytics', 'CRO'] },
    ],
  },

  work: {
    navLabel: 'Work',
    eyebrow: 'Selected work',
    title: 'Products our clients *love* to use.',
    text: 'A few recent launches. Every project is measured by one thing — the results it brings to the business.',
    items: [
      { name: 'Verdant Finance', type: 'Fintech web app', year: '2026', result: '+64% sign-ups', colors: ['#34ebb0', '#0b4f6c'], href: '#contact', size: 'wide' },
      { name: 'Nimbus Health', type: 'Mobile app', year: '2025', result: '4.8★ app rating', colors: ['#4fb4ff', '#1b1f5e'], href: '#contact', size: 'narrow' },
      { name: 'Orbit Logistics', type: 'AI dashboard', year: '2025', result: '30% faster dispatch', colors: ['#b5fff0', '#126b5a'], href: '#contact', size: 'half' },
      { name: 'Lumen Studio', type: 'Brand & website', year: '2024', result: '3× organic traffic', colors: ['#7af0c9', '#3a2a7a'], href: '#contact', size: 'half' },
    ],
  },

  process: {
    navLabel: 'Process',
    eyebrow: 'How we work',
    title: 'A simple process, *no surprises*.',
    text: 'You always know what is happening, what comes next and what it costs.',
    steps: [
      { title: 'Discover', time: 'Week 1', text: 'Workshops to understand your users, goals and constraints. We agree on scope, success metrics and a clear plan.' },
      { title: 'Design', time: 'Weeks 2–3', text: 'Wireframes, visual design and an interactive prototype you can click through and test with real users.' },
      { title: 'Build', time: 'Weeks 4–8', text: 'Weekly releases you can try. Clean, typed code with automated tests and a staging site from day one.' },
      { title: 'Launch & grow', time: 'Ongoing', text: 'Go-live, monitoring and analytics — then we keep improving the product based on real data.' },
    ],
  },

  about: {
    navLabel: 'About',
    eyebrow: 'About Trivionix',
    title: 'A small studio with a *big* impact.',
    text: 'We are designers, engineers and AI specialists who care about craft. We partner with startups and growing companies to turn ideas into products people actually use — and we stay to help them grow.',
    points: [
      'Senior team, no juniors learning on your budget',
      'Fixed weekly pricing and clear scope',
      'You own 100% of the code and designs',
      'Built for speed, accessibility and SEO',
    ],
    numbers: [
      { value: 6, suffix: '+', label: 'Years building products' },
      { value: 120, suffix: '+', label: 'Projects delivered' },
      { value: 15, suffix: '', label: 'Countries served' },
      { value: 24, suffix: '/7', label: 'Support & monitoring' },
    ],
  },

  testimonials: {
    navLabel: 'Clients',
    eyebrow: 'Client stories',
    title: 'Trusted by teams who *ship*.',
    text: '',
    items: [
      { quote: 'Trivionix rebuilt our platform in eight weeks. Sign-ups jumped by two thirds and our support tickets dropped the same month.', name: 'Sara Malik', role: 'CEO, Verdant Finance', rating: 5 },
      { quote: 'They feel like part of our team. Clear updates every week, honest advice, and the app our users rate 4.8 stars.', name: 'Daniel Okoye', role: 'Product Lead, Nimbus Health', rating: 5 },
      { quote: 'The AI dispatch tool paid for itself in the first quarter. Smart people who care about the business outcome, not just the code.', name: 'Priya Nair', role: 'COO, Orbit Logistics', rating: 5 },
    ],
  },

  contact: {
    navLabel: '',
    eyebrow: "Let's talk",
    title: "Have an idea? Let's *build* it together.",
    text: "Tell us a little about your project and we'll reply within one working day with next steps.",
    services: ['Website', 'Web app', 'Mobile app', 'AI solution', 'Design only', 'Something else'],
    submitLabel: 'Send message',
    endpoint: '', // e.g. 'https://formspree.io/f/your-id' — empty = demo mode
    successMessage: "Thanks! We'll get back to you within one working day.",
  },

  /* ───────────────────────── Footer ───────────────────────── */
  footer: {
    columns: [
      {
        title: 'Services',
        links: [
          { label: 'Web Development', href: '#services' },
          { label: 'AI Solutions', href: '#services' },
          { label: 'Mobile Apps', href: '#services' },
          { label: 'UI/UX Design', href: '#services' },
          { label: 'Cloud & DevOps', href: '#services' },
        ],
      },
      {
        title: 'Company',
        links: [
          { label: 'About Us', href: '#about' },
          { label: 'Our Work', href: '#work' },
          { label: 'Process', href: '#process' },
          { label: 'Contact', href: '#contact' },
        ],
      },
      {
        title: 'Resources',
        links: [
          { label: 'Testimonials', href: '#testimonials' },
          { label: 'Case Studies', href: '#work' },
          { label: 'FAQ', href: '#contact' },
          { label: 'Privacy Policy', href: '#' },
        ],
      },
    ],
    social: [
      { network: 'instagram', href: '#' },
      { network: 'linkedin', href: '#' },
      { network: 'x', href: '#' },
      { network: 'youtube', href: '#' },
      { network: 'tiktok', href: '#' },
    ],
    treeImage: '/tree.webp',
    treeSize: 0.34,
    bloom: 0.85,
  },
};

export default site;
