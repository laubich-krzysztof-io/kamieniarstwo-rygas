## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Project Context — Kamieniarstwo Marcin Rygas

- **Active branch:** `feat/quorn-editorial-redesign` (synced with `origin/feat/quorn-editorial-redesign`)
- **Production URL:** https://kamieniarstwo-rygas.vercel.app (deployed via `vercel --prod --yes`)
- **Stack:** Astro 7, React 19, Tailwind CSS v4, GSAP, Vercel (`@astrojs/vercel`)
- **Visual Direction:** Quorn Stone (`mystonefloor.com`) editorial warm stone palette (`#FEFBF7` limestone, `#F3EEE5`/`#F3EBE2` sand, `#707458` sage, `#2C2F2B` graphite, `#9E8259` bronze, `#FF0000` Rygas logo accent; `Cormorant Garamond` + `Plus Jakarta Sans`).
- **Key Implemented Components:**
  - `src/components/Navbar.astro` & `src/components/RygasNavbar.tsx`: Top scrolling demo marquee (`demo-marquee-track`), 3-tier header with original red diagonal Rygas logo (`logo-rygas-clean.png`), and 2-card floating mega-menu with granite swatches.
  - `src/components/Hero.astro`: Asymmetric split hero (sage panel + stone video + floating swatch pill) and 4-column sand USP strip.
  - `src/components/GraniteShowcase.astro`: 3-column `4:5` granite grid (`src/data/granites.ts`) with finish switcher (`poler` / `satyna` / `plomieniowanie`) and calculator integration (`rygas:select-stone`).
  - `src/components/GallerySection.tsx` & `src/data/gallery.ts`: 4-tab case study showcase + 4-column `4:5` portfolio grid (`public/images/realizacja-01.jpg`..`08.jpg`), `Realizacja` / `Kamień` view toggle, 2-up Lightbox, and calculator integration (`rygas:select-realization`).
  - `src/components/PricingCalculator.tsx`, `src/components/ContactSection.astro`, `src/components/Footer.astro` (includes Krzysztof Laubich copyright & demo/legal disclaimers), `src/components/MobileStickyBar.astro`.
  - `src/components/FloatingAdvisorWidget.tsx` & `src/pages/api/advisor.ts`: Bottom-right AI Advisor trigger (`Zapytaj Doradcę AI`) and drawer with **EU AI Act (2024/1689, Art. 50)** transparency disclosure, GDPR notice, and live calculator context.
  - **SEO:** Canonical, Open Graph, Twitter Card, JSON-LD `HomeAndConstructionBusiness` in `src/layouts/Layout.astro`, plus `public/robots.txt` and `public/sitemap.xml`.
