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

- **Active branch:** `feat/quorn-editorial-redesign` (last pushed commit `a5760c5`; **uncommitted local changes:** `GraniteShowcase.astro`, `GallerySection.tsx`, and `public/images/granit-*.jpg` — ready to review, commit & deploy)
- **Production URL:** https://kamieniarstwo-rygas.vercel.app (deployed via `vercel --prod --yes`)
- **Stack:** Astro 7, React 19, Tailwind CSS v4, GSAP, Vercel (`@astrojs/vercel`)
- **Visual Direction:** Quorn Stone (`mystonefloor.com`) editorial warm stone palette (`#FEFBF7` limestone, `#F3EEE5`/`#F3EBE2` sand, `#707458` sage, `#2C2F2B` graphite, `#9E8259` bronze, `#FF0000` Rygas logo accent; `Cormorant Garamond` + `Plus Jakarta Sans`).
- **Key Implemented Components:**
  - `src/components/Navbar.astro` & `src/components/RygasNavbar.tsx`: Top scrolling demo marquee (`demo-marquee-track`), 3-tier header with full-bleed left red diagonal Rygas logo (`logo-rygas-clean.png`), out-of-flow `TIER 3` (`h-11` static spacer in `Navbar.astro` + hysteresis `>110`/`<40` for `0px` scroll jump), and 2-card floating mega-menu.
  - `src/components/Hero.astro` & `src/styles/global.css`: Asymmetric split hero (sage panel + 5-slide architectural curtain reveal & Ken Burns photo showcase every 5s + synced swatch pill + `01/05` progress bar) and 4-column sand USP strip.
  - `src/components/GraniteShowcase.astro`: 3-column `4:5` granite grid (`src/data/granites.ts`) with real free Unsplash macro textures (`public/images/granit-*.jpg`), finish switcher (`poler` / `satyna` / `plomieniowanie`), and calculator integration (`rygas:select-stone`).
  - `src/components/GallerySection.tsx` & `src/data/gallery.ts`: 4-tab case study showcase + 4-column `4:5` portfolio grid (`public/images/realizacja-01.jpg`..`08.jpg`), `Realizacja` / `Kamień` view toggle (shows real `granit-*.jpg` macro photos), 2-up Lightbox, and calculator integration (`rygas:select-realization`).
  - `src/components/PricingCalculator.tsx`, `src/components/ContactSection.astro`, `src/components/Footer.astro` (includes Krzysztof Laubich copyright & demo/legal disclaimers), `src/components/MobileStickyBar.astro`.
  - `src/components/FloatingAdvisorWidget.tsx` & `src/pages/api/advisor.ts`: Bottom-right AI Advisor trigger (`Zapytaj Doradcę AI`) and drawer with **EU AI Act (2024/1689, Art. 50)** transparency disclosure, GDPR notice, and live calculator context.
  - **SEO:** Canonical, Open Graph, Twitter Card, JSON-LD `HomeAndConstructionBusiness` in `src/layouts/Layout.astro`, plus `public/robots.txt` and `public/sitemap.xml`.
