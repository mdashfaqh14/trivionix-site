# Agency site template (Vite + TypeScript)

A one-page website template with an animated Unicorn Studio background and a WebGL "tree" footer.
**All content, colours, fonts and sections are set in one file:**

```
src/config/site.config.ts
```

The example content is for a fictional studio, "Trivionix". Replace it with your own.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173 (updates live as you edit)
npm run build      # type-check + production build into dist/
npm run preview    # preview the production build
```

Upload the `dist/` folder to any static host (Netlify, Vercel, GitHub Pages, cPanel…).

---

## Customising: everything is in `site.config.ts`

The config is fully typed: your editor autocompletes every field and `npm run build` stops with a
clear error if something is missing or misspelled.

| What you want to change | Where in `site.config.ts` |
| --- | --- |
| Company name, tagline, email, "Designed by" credit | `brand` |
| Logo | `brand.logoSvg` (paste any inline SVG; `''` for text only) |
| Browser tab title and Google description | `seo` |
| Colours, fonts, card roundness | `theme` |
| Animated background on/off, or another Unicorn Studio scene | `background` |
| Top-bar button | `nav.cta` (`null` hides it) |
| Which sections appear, and their order | `sections` |
| Text, cards, stats, quotes… of each section | `hero`, `services`, `work`, `process`, `about`, `testimonials`, `contact` |
| Footer columns, social links, tree image | `footer` |

### Text tricks
- Wrap a word in `*asterisks*` in a title to give it the gradient highlight: `'We build *great* sites'`.
- Links: `'#services'` scrolls to a section, `'https://…'` opens a page, `'mailto:you@site.com'` opens email.

### Sections
- **Hide** a section: remove its id from `sections`. Its menu link disappears too.
- **Reorder**: change the order of ids in `sections`.
- **Menu label**: each section's `navLabel`. Use `''` to keep a section out of the top menu.

### Colours and fonts (`theme`)
- `accentRgb` / `accent2Rgb` are written as `'r, g, b'` (e.g. `'255, 120, 80'`). They drive buttons,
  glows, highlights and the gradient everywhere.
- `headingFont` / `bodyFont`: any family name from [fonts.google.com](https://fonts.google.com),
  e.g. `'Playfair Display'`, `'Manrope'`. They load automatically.
- The glowing rings in the footer are drawn in WebGL; their colours are the `STOPS` list at the top of
  `src/sections/footer/scene.ts`.

### Images
Put files in `public/` and reference them from the root:
- Project cover: `work.items[n].image: '/covers/shop.jpg'` (without it, the colourful generated art is used).
- Testimonial photo: `testimonials.items[n].photo: '/people/sara.jpg'` (without it, initials are shown).
- Footer tree: `footer.treeImage` (use a PNG/WebP with a **transparent** background).
- Favicon: replace `public/favicon.svg`.

### Icons
Service cards use `icon: 'code' | 'ai' | 'mobile' | 'design' | 'cloud' | 'growth' | 'shield' | 'cart' |
'chat' | 'camera' | 'megaphone' | 'database' | 'rocket' | 'globe'`. Add more in `src/shared/icons.ts`.
Social networks: `instagram, linkedin, x, youtube, tiktok, facebook, github, dribbble`.

### Contact form
By default it runs in **demo mode** (checks the fields and shows a thank-you, sends nothing).
To receive messages, create a free form at a service such as [Formspree](https://formspree.io) and set:

```ts
contact: { …, endpoint: 'https://formspree.io/f/your-form-id' }
```

The form posts `name`, `email`, `service` and `message` as JSON.

### Background
`background.unicornProjectId` takes any Unicorn Studio project id (the `data-us-project="…"` value in an
embed code). Set `background.enabled: false` for a plain colour.

`renderWidth` exists because Unicorn chooses its Desktop/Tablet/Mobile layout from the window width, and
this scene's Desktop layout is almost black. Rendering at 980 px (just under its 992 px Desktop breakpoint)
and scaling up uses the brighter Tablet layout. For a scene whose Desktop layout looks good, set
`renderWidth: 0`.

---

## Project structure

```
src/
  config/
    site.config.ts        ← edit this
    types.ts              what each config field means (with comments)
  main.ts                 builds the page from the config
  styles/global.css       shared styles: buttons, cards, headings, layout
  shared/                 helpers: theme, icons, text formatting, scroll reveal
  sections/               one folder per section (its .ts + .css)
    background/  navbar/  hero/  services/  work/  process/
    about/  testimonials/  contact/  footer/ (+ scene.ts, shaders.ts for the WebGL)
public/                   images, favicon, footer tree
```

### Adding your own section
1. Create `src/sections/pricing/pricing.ts` exporting `createPricing(site: SiteConfig): HTMLElement`
   (copy an existing section as a starting point) and a `pricing.css` next to it.
2. In `src/config/types.ts`, add `'pricing'` to `SectionId` and a `pricing` field to `SiteConfig`.
3. Add the content to `site.config.ts` and put `'pricing'` in `sections`.
4. Register it in the `SECTIONS` map in `src/main.ts`.
