# Raport Impeccable Audit — Kamieniarstwo Marcin Rygas

> **Zakres:** Audyt techniczny kodu lokalnego (`src/`), bez modyfikacji plików strony, bez pusha na GitHub i bez wdrożenia na Vercel.  
> **Uwaga metodologiczna:** Audyt przeprowadzony na poziomie kodu źródłowego oraz detektora mechanicznego `impeccable detect` (bez uruchamiania przeglądarki zgodnie z wcześniejszym ustaleniem).

---

## Audit Health Score

| # | Wymiar | Ocena | Kluczowe ustalenie |
|---|--------|-------|--------------------|
| 1 | Accessibility (A11y) | **2 / 4** | Brak `htmlFor`/`id` w formularzu demo, niski kontrast małego tekstu `text-bronze` (`#9E8259`), brak focus trap w modalu galerii |
| 2 | Performance | **4 / 4** | Statyczny prerendering `index.astro`, `loading="lazy"`, brak ciężkich bibliotek runtime |
| 3 | Theming | **3 / 4** | Spójne tokeny `@theme` w `global.css`, brak wariantu `prefers-reduced-motion` dla wideo w Hero |
| 4 | Responsive Design | **3 / 4** | Dobry układ siatek i dolny pasek mobilny, ale brak mobilnego menu dla sekcji `#oferta`, `#granity`, `#realizacje`, `#kontakt` |
| 5 | Implementation Integrity | **4 / 4** | Spójny system architektoniczny (ostre krawędzie, linie `1px solid #D8D4CC`, brak generycznych kart). 1 ostrzeżenie detektora (`Plus Jakarta Sans`) wynika wprost z briefu |
| **Suma** | | **16 / 20** | **Good (do dopracowania dostępność i nawigacja mobilna)** |

---

## Werdykt Implementation Integrity

**PASS.** Kod wyraża spójny, dedykowany system architektonicznego showroomu kamieniarskiego bez dryfu projektowego, zbędnych cieni czy zaokrągleń. Detektor `impeccable detect` zgłosił wyłącznie 1 ostrzeżenie (`overused-font: Plus Jakarta Sans` w `src/layouts/Layout.astro:26`), które jest świadomym wyjątkiem wynikającym bezpośrednio z wytycznych projektu.

---

## Szczegółowe znaleziska (wg priorytetu)

### [P1 Major] Brak powiązania `<label>` z polami formularza kontaktowego
- **Lokalizacja:** `src/components/PricingCalculator.tsx` (krok 4, pola *Imię i nazwisko*, *Telefon kontaktowy*, *Miejscowość*, *Dodatkowe uwagi*)
- **Kategoria:** Accessibility
- **Wpływ:** Czytniki ekranu nie odczytują etykiet przy wejściu w pola formularza; kliknięcie etykiety nie ustawia fokusu w polu.
- **Standard:** WCAG 2.1 SC 1.3.1 / 4.1.2
- **Rekomendacja:** Dodać unikalne `id` do pól `<input>` / `<textarea>` i powiązać je przez `htmlFor`.
- **Sugerowana komenda:** `$impeccable harden`

### [P1 Major] Niski kontrast małego tekstu akcentowego (`#9E8259` na `#F4F2EE`)
- **Lokalizacja:** `src/styles/global.css` (`--color-bronze: #9E8259`) oraz etykiety `text-xs text-bronze` w `Hero.astro`, `OfferSection.astro`, `GraniteShowcase.astro`, `GallerySection.tsx`, `PricingCalculator.tsx`, `AiAdvisorPanel.tsx`, `ContactSection.astro`
- **Kategoria:** Accessibility
- **Wpływ:** Stosunek kontrastu `#9E8259` na tle `#F4F2EE` wynosi ok. `3.05:1`, co wystarcza dla ramek i dużych nagłówków, ale jest poniżej wymaganego `4.5:1` dla małego tekstu (`11–12px`).
- **Standard:** WCAG 2.1 AA (SC 1.4.3)
- **Rekomendacja:** Wprowadzić osobny token dla tekstu brązowego (np. `--color-bronze-text: #7A613E`, kontrast > `4.6:1` na `#F4F2EE`), pozostawiając `#9E8259` wyłącznie na obramowania i większe elementy dekoracyjne.
- **Sugerowana komenda:** `$impeccable polish`

### [P1 Major] Brak mobilnego menu dla linków nawigacji
- **Lokalizacja:** `src/components/Navbar.astro` (`hidden items-center gap-8 lg:flex`)
- **Kategoria:** Responsive Design / Accessibility
- **Wpływ:** Na telefonach i tabletach (`< 1024px`) użytkownik nie ma w górnym pasku dostępu do sekcji *Oferta*, *Granity*, *Realizacje* i *Kontakt* (widoczny jest tylko telefon oraz dolny pasek z wyceną).
- **Rekomendacja:** Dodać lekki, minimalistyczny przycisk menu (`Menu` / `×`) dla ekranów `< lg` rozwijający listę linków pod paskiem nawigacji.
- **Sugerowana komenda:** `$impeccable adapt`

### [P2 Minor] Brak focus trap i przywracania fokusu w modalu galerii
- **Lokalizacja:** `src/components/GallerySection.tsx` (podgląd powiększenia `role="dialog"`)
- **Kategoria:** Accessibility
- **Wpływ:** Użytkownik klawiatury może wyjść klawiszem `Tab` poza otwarty modal; przycisk zamknięcia `×` ma wymiar poniżej `44×44px` na urządzeniach dotykowych.
- **Rekomendacja:** Dodać obsługę powrotu fokusu na przycisk otwierający po zamknięciu modala, zablokować scroll `body` podczas otwartego modala oraz powiększyć strefę dotykową przycisku `×` do min. `44×44px`.
- **Sugerowana komenda:** `$impeccable harden`

### [P2 Minor] Brak linku „Przejdź do treści” (Skip link) oraz atrybutów `aria-current="step"` / `aria-pressed`
- **Lokalizacja:** `src/layouts/Layout.astro`, `src/pages/index.astro`, `src/components/PricingCalculator.tsx`
- **Kategoria:** Accessibility
- **Wpływ:** Użytkownicy klawiatury muszą przeklikać całą nawigację przy każdym przejściu na górę; w kreatorze wyceny aktywny krok i wybrane opcje są rozróżniane głównie wizualnie.
- **Rekomendacja:** Dodać `<a href="#main-content" class="sr-only focus:not-sr-only ...">` oraz `aria-current="step"` na aktywnym kroku i `aria-pressed` na przyciskach wyboru.
- **Sugerowana komenda:** `$impeccable harden`

### [P2 Minor] Brak obsługi `prefers-reduced-motion` dla wideo w Hero
- **Lokalizacja:** `src/components/Hero.astro` (`<video autoplay muted loop playsinline>`)
- **Kategoria:** Accessibility / Theming
- **Wpływ:** Po wrzuceniu pliku `/images/hero.mp4` osoby z włączoną redukcją ruchu w systemie zobaczą stale odtwarzane wideo w tle.
- **Rekomendacja:** Dodać w `global.css` regułę `@media (prefers-reduced-motion: reduce)` ukrywającą lub wyciszającą animację wideo oraz wyłączającą płynne przewijanie (`scroll-behavior: auto`).
- **Sugerowana komenda:** `$impeccable polish`

### [P3 Polish] Zabezpieczenie przed nakładaniem się tekstu i komunikatu w placeholderach przy węższych ekranach
- **Lokalizacja:** `src/components/GallerySection.tsx`, `src/components/GraniteShowcase.astro`
- **Kategoria:** Responsive Design
- **Wpływ:** Po wrzuceniu docelowych zdjęć JPG etykiety „Miejsce na zdjęcie z pracowni” powinny zostać ukryte lub opcjonalnie wyłączone, żeby nie zasłaniały prawdziwych fotografii realizacji.
- **Rekomendacja:** Dodać klasę lub logikę ukrywającą badge „Miejsce na zdjęcie z pracowni”, gdy `<img>` załaduje się poprawnie (widoczny tylko w stanie fallbacku bez pliku JPG).
- **Sugerowana komenda:** `$impeccable polish`

---

## Pozytywne elementy (do zachowania)
- Spójna, konsekwentna architektura wizualna (`#F4F2EE`, `#141414`, linie `1px solid #D8D4CC`, `rounded-none`).
- Bardzo dobra wydajność: statyczny prerendering `index.astro` z wydzielonym endpointem serwerowym `/api/advisor`.
- Czytelna separacja danych domenowych w `src/data/` (`company.ts`, `granites.ts`, `gallery.ts`, `pricingConfig.ts`).
- Bezpieczne ładowanie mapy dopiero po kliknięciu użytkownika (zero zbędnych skryptów zewnętrznych przy starcie strony).

---

## Planowane kroki naprawy (lokalnie, przed ewentualnym wdrożeniem)
1. **[P1] `$impeccable harden`** — powiązanie etykiet formularza (`htmlFor`/`id`), `aria-current="step"` / `aria-pressed` w kreatorze, focus/scroll-lock i większy przycisk `×` w modalu galerii, skip-link w `Layout.astro`.
2. **[P1] `$impeccable adapt`** — dodanie minimalistycznego menu mobilnego w `Navbar.astro`.
3. **[P1/P2/P3] `$impeccable polish`** — nowy token `--color-bronze-text` o kontraście > 4.6:1 dla małych etykiet, obsługa `prefers-reduced-motion`, automatyczne ukrywanie napisu „Miejsce na zdjęcie z pracowni” po wstawieniu prawdziwego `.jpg`.
