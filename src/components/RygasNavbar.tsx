"use client";

import React, { useEffect, useRef, useState } from "react";
import { COMPANY } from "../data/company";
import { GRANITES } from "../data/granites";

type PillarId = "oferta" | "realizacje" | "pracownia";

interface SubNavItem {
  id: string;
  label: string;
  href: string;
  categoryTitle: string;
  quickLinks: { label: string; href: string }[];
  facetTitle: string;
  facetItems: { label: string; note: string; href: string }[];
  featuredImage: string;
  featuredCaption: string;
  featuredHref: string;
}

const PILLARS: { id: PillarId; label: string; subItems: SubNavItem[] }[] = [
  {
    id: "oferta",
    label: "Oferta",
    subItems: [
      {
        id: "nagrobki",
        label: "Nagrobki",
        href: "#oferta",
        categoryTitle: "Kamieniarstwo nagrobne",
        quickLinks: [
          { label: "Nagrobki pojedyncze", href: "#realizacje" },
          { label: "Nagrobki podwójne", href: "#realizacje" },
          { label: "Nagrobki urnowe", href: "#realizacje" },
          { label: "Grobowce rodzinne", href: "#oferta" },
        ],
        facetTitle: "Zakres wykonania",
        facetItems: [
          { label: "Projekt i proporcje", note: "Klasyczne i minimalistyczne", href: "#oferta" },
          { label: "Fundamentowanie", note: "Solidna podstawa na lata", href: "#proces" },
          { label: "Liternictwo i złocenie", note: "Piaskowane lub kute", href: "#oferta" },
          { label: "Montaż na cmentarzu", note: "Cały Dolny Śląsk", href: "#kontakt" },
        ],
        featuredImage: "/images/realizacja-01.jpg",
        featuredCaption: "Nagrobek pojedynczy · Granit Szwed",
        featuredHref: "#realizacje",
      },
      {
        id: "blaty",
        label: "Blaty kuchenne",
        href: "#oferta",
        categoryTitle: "Blaty i wyspy z granitu",
        quickLinks: [
          { label: "Blaty kuchenne L i U", href: "#realizacje" },
          { label: "Wyspy monolityczne", href: "#realizacje" },
          { label: "Blaty łazienkowe", href: "#oferta" },
          { label: "Połączenie z parapetem", href: "#realizacje" },
        ],
        facetTitle: "Obróbka i montaż",
        facetItems: [
          { label: "Zlew podwieszany", note: "Precyzyjne frezowanie", href: "#realizacje" },
          { label: "Płyta na równi z blatem", note: "Zlicowanie bez rantu", href: "#realizacje" },
          { label: "Wykończenie satynowe", note: "Aksamitny mat bez smug", href: "#granity" },
          { label: "Pomiar laserowy", note: "Dojazd do klienta", href: "#kontakt" },
        ],
        featuredImage: "/images/realizacja-02.jpg",
        featuredCaption: "Blat w układzie L · Nero Zimbabwe",
        featuredHref: "#realizacje",
      },
      {
        id: "schody",
        label: "Schody i parapety",
        href: "#oferta",
        categoryTitle: "Architektura kamienna",
        quickLinks: [
          { label: "Schody zewnętrzne", href: "#realizacje" },
          { label: "Schody wewnętrzne", href: "#oferta" },
          { label: "Parapety na wymiar", href: "#realizacje" },
          { label: "Okładziny kominkowe", href: "#realizacje" },
        ],
        facetTitle: "Bezpieczeństwo i detal",
        facetItems: [
          { label: "Stopnie płomieniowane", note: "Antypoślizgowe na mróz", href: "#granity" },
          { label: "Polerowane podstopnice", note: "Kontrast faktury", href: "#realizacje" },
          { label: "Cięcie pod kątem 45°", note: "Monolityczne narożniki", href: "#realizacje" },
          { label: "Ćwierćwałek i fazy", note: "Ręcznie szlifowane", href: "#oferta" },
        ],
        featuredImage: "/images/realizacja-04.jpg",
        featuredCaption: "Schody wejściowe · Granit Strzegom",
        featuredHref: "#realizacje",
      },
      {
        id: "wzornik",
        label: "Wzornik granitów",
        href: "/#granity",
        categoryTitle: "Wyselekcjonowane granity",
        quickLinks: [
          { label: "Granity jasne (Strzegom)", href: "/#granity" },
          { label: "Granity średnie (Impala, Kashmir)", href: "/#granity" },
          { label: "Granity ciemne (Szwed, Nero)", href: "/#granity" },
          { label: "Mapa złóż świata (Nowość)", href: "/mapa-kamieni" },
        ],
        facetTitle: "Powierzchnie płyt",
        facetItems: [
          { label: "Poler lustrzany", note: "Wydobywa głębię ziarna", href: "/#granity" },
          { label: "Satyna (mat)", note: "Szlachetne, miękkie odbicie", href: "/#granity" },
          { label: "Płomieniowanie", note: "Struktura antypoślizgowa", href: "/#granity" },
          { label: "Oględziny w pracowni", note: "Pasiecznik 2", href: "/#kontakt" },
        ],
        featuredImage: "/images/realizacja-06.jpg",
        featuredCaption: "Kashmir White · Blat z parapetem",
        featuredHref: "/#granity",
      },
      {
        id: "mapa-kamieni",
        label: "Mapa złóż świata",
        href: "/mapa-kamieni",
        categoryTitle: "Atlas złóż kamienia",
        quickLinks: [
          { label: "Otwórz wirtualną mapę", href: "/mapa-kamieni" },
          { label: "Złoża wzornika Rygas", href: "/mapa-kamieni" },
          { label: "Najcenniejsze kamienie świata", href: "/mapa-kamieni" },
          { label: "Wróć do wzornika", href: "/#granity" },
        ],
        facetTitle: "Regiony wydobycia",
        facetItems: [
          { label: "Polska i Skandynawia", note: "Strzegom, Szwed, Larvik", href: "/mapa-kamieni" },
          { label: "Włochy i Basen Śródziemnomorski", note: "Calacatta, Portoro, Thassos", href: "/mapa-kamieni" },
          { label: "Brazylia i Madagaskar", note: "Patagonia, Azul Bahia, Labradoryt", href: "/mapa-kamieni" },
          { label: "Indie i Afryka Południowa", note: "Kashmir, Impala, Nero Zimbabwe", href: "/mapa-kamieni" },
        ],
        featuredImage: "/images/granit-nero-zimbabwe.jpg",
        featuredCaption: "Pochodzenie bloków · Mapa świata",
        featuredHref: "/mapa-kamieni",
      },
      {
        id: "liternictwo",
        label: "Liternictwo i renowacje",
        href: "#oferta",
        categoryTitle: "Liternictwo i konserwacja",
        quickLinks: [
          { label: "Dopisywanie liter", href: "#oferta" },
          { label: "Złocenie i srebrzenie", href: "#oferta" },
          { label: "Poziomowanie pomników", href: "#oferta" },
          { label: "Czyszczenie i impregnacja", href: "#kontakt" },
        ],
        facetTitle: "Usługi cmentarne",
        facetItems: [
          { label: "Piaskowanie napisów", note: "Głęboki, trwały ryt", href: "#oferta" },
          { label: "Litery mosiężne i stalowe", note: "Odporne na warunki", href: "#oferta" },
          { label: "Demontaż do pochówku", note: "Z ponownym montażem", href: "#kontakt" },
          { label: "Szybka wycena", note: "Telefonicznie lub na miejscu", href: "#wycena" },
        ],
        featuredImage: "/images/realizacja-05.jpg",
        featuredCaption: "Detal tablicy · Granit Impala",
        featuredHref: "#realizacje",
      },
    ],
  },
  {
    id: "realizacje",
    label: "Realizacje",
    subItems: [
      {
        id: "wszystkie",
        label: "Wszystkie realizacje",
        href: "#realizacje",
        categoryTitle: "Portfolio pracowni",
        quickLinks: [
          { label: "Przegląd realizacji (08)", href: "#realizacje" },
          { label: "Widok realizacji i kamienia", href: "#realizacje" },
          { label: "Zajrzyj do projektów", href: "#realizacje" },
        ],
        facetTitle: "Region realizacji",
        facetItems: [
          { label: "Lubomierz i Pasiecznik", note: "Realizacje lokalne", href: "#realizacje" },
          { label: "Jelenia Góra", note: "Blaty, kominki i pomniki", href: "#realizacje" },
          { label: "Gryfów i Lwówek Śląski", note: "Schody i nagrobki", href: "#realizacje" },
          { label: "Świeradów-Zdrój i Wleń", note: "Kuchnie i formy urnowe", href: "#realizacje" },
        ],
        featuredImage: "/images/realizacja-08.jpg",
        featuredCaption: "Kominek i parapety · Jelenia Góra",
        featuredHref: "#realizacje",
      },
      {
        id: "kat-nagrobki",
        label: "Nagrobki z regionu",
        href: "#realizacje",
        categoryTitle: "Realizacje nagrobne",
        quickLinks: [
          { label: "Pojedynczy — Szwed (Lubomierz)", href: "#realizacje" },
          { label: "Podwójny — Strzegom (Gryfów)", href: "#realizacje" },
          { label: "Z krzyżem — Impala (Pasiecznik)", href: "#realizacje" },
          { label: "Urnowy — Orion (Wleń)", href: "#realizacje" },
        ],
        facetTitle: "Style formy",
        facetItems: [
          { label: "Nowoczesne minimalistyczne", note: "Czyste fazowane bryły", href: "#realizacje" },
          { label: "Klasyczne z cokołem", note: "Ponadczasowe proporcje", href: "#realizacje" },
          { label: "Horyzontalne urnowe", note: "Kompaktowe z opaską", href: "#realizacje" },
        ],
        featuredImage: "/images/realizacja-03.jpg",
        featuredCaption: "Nagrobek podwójny · Gryfów Śląski",
        featuredHref: "#realizacje",
      },
      {
        id: "kat-architektura",
        label: "Blaty i schody",
        href: "#realizacje",
        categoryTitle: "Kamień we wnętrzu i domu",
        quickLinks: [
          { label: "Kuchnia z wyspą — Nero Zimbabwe", href: "#realizacje" },
          { label: "Schody wejściowe — Strzegom", href: "#realizacje" },
          { label: "Blat z parapetem — Kashmir White", href: "#realizacje" },
          { label: "Kominek i parapety — Impala", href: "#realizacje" },
        ],
        facetTitle: "Zastosowania",
        facetItems: [
          { label: "Kuchnie na wymiar", note: "Grubość 2 i 3 cm", href: "#realizacje" },
          { label: "Schody zewnętrzne", note: "Płomieniowane stopnice", href: "#realizacje" },
          { label: "Kominki i parapety", note: "Jednolity blok kamienia", href: "#realizacje" },
        ],
        featuredImage: "/images/realizacja-02.jpg",
        featuredCaption: "Blat kuchenny · Jelenia Góra",
        featuredHref: "#realizacje",
      },
      {
        id: "kalkulator",
        label: "Kalkulator wyceny",
        href: "#wycena",
        categoryTitle: "Wstępna wycena online",
        quickLinks: [
          { label: "Wyceń nagrobek", href: "#wycena" },
          { label: "Wyceń blat kuchenny", href: "#wycena" },
          { label: "Wyceń schody granitowe", href: "#wycena" },
        ],
        facetTitle: "Jak to działa",
        facetItems: [
          { label: "1. Wybierz kategorię i styl", note: "Klasyczny lub nowoczesny", href: "#wycena" },
          { label: "2. Dobierz odcień granitu", note: "6 sprawdzonych kamieni", href: "#wycena" },
          { label: "3. Poznaj orientacyjny koszt", note: "Bez zobowiązań", href: "#wycena" },
        ],
        featuredImage: "/images/realizacja-06.jpg",
        featuredCaption: "Dobór kamienia i wstępny kosztorys",
        featuredHref: "#wycena",
      },
    ],
  },
  {
    id: "pracownia",
    label: "Pracownia",
    subItems: [
      {
        id: "proces",
        label: "Proces realizacji",
        href: "#proces",
        categoryTitle: "Od pomiaru do montażu",
        quickLinks: [
          { label: "01 · Pomiar i doradztwo", href: "#proces" },
          { label: "02 · Obróbka w pracowni", href: "#proces" },
          { label: "03 · Montaż z gwarancją", href: "#proces" },
        ],
        facetTitle: "Standard pracowni",
        facetItems: [
          { label: "Własny park maszynowy", note: "Pełna kontrola jakości", href: "#proces" },
          { label: "Selekcja bloków", note: "Sprawdzona gęstość granitu", href: "#granity" },
          { label: "20+ lat doświadczenia", note: "Działamy od 2004 roku", href: "#proces" },
        ],
        featuredImage: "/images/realizacja-07.jpg",
        featuredCaption: "Precyzja obróbki w Pasieczniku",
        featuredHref: "#proces",
      },
      {
        id: "dojazd",
        label: "Dojazd — Pasiecznik 2",
        href: "#kontakt",
        categoryTitle: "Odwiedź pracownię",
        quickLinks: [
          { label: "Mapa dojazdu (Google Maps)", href: "#kontakt" },
          { label: "Wyznacz trasę", href: "#kontakt" },
          { label: "Godziny otwarcia", href: "#kontakt" },
        ],
        facetTitle: "Lokalizacja",
        facetItems: [
          { label: COMPANY.address.street, note: COMPANY.address.postalCity, href: "#kontakt" },
          { label: "Obszar działania", note: COMPANY.serviceArea.slice(0, 4).join(", "), href: "#kontakt" },
          { label: "Godziny pracy", note: COMPANY.hours, href: "#kontakt" },
        ],
        featuredImage: "/images/realizacja-04.jpg",
        featuredCaption: "Pasiecznik 2 · Dolny Śląsk",
        featuredHref: "#kontakt",
      },
      {
        id: "kontakt-sub",
        label: "Kontakt i pomiar",
        href: "#kontakt",
        categoryTitle: "Porozmawiajmy o projekcie",
        quickLinks: [
          { label: `Telefon: ${COMPANY.phone}`, href: COMPANY.phoneHref },
          { label: `Adres: ${COMPANY.address.street}`, href: "#kontakt" },
          { label: "Formularz wyceny", href: "#wycena" },
        ],
        facetTitle: "Bezpośrednie wsparcie",
        facetItems: [
          { label: "Bezpłatna konsultacja", note: "Dobór kamienia i bryły", href: "#kontakt" },
          { label: "Pomiar w terenie", note: "Jelenia Góra, Lwówek, Gryfów", href: "#kontakt" },
        ],
        featuredImage: "/images/realizacja-08.jpg",
        featuredCaption: "Indywidualne doradztwo od 2004 r.",
        featuredHref: "#kontakt",
      },
    ],
  },
];

export default function RygasNavbar() {
  const [activePillar, setActivePillar] = useState<PillarId>("oferta");
  const [hoveredSubId, setHoveredSubId] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  const currentPillar = PILLARS.find((p) => p.id === activePillar) ?? PILLARS[0];
  const activeSubItem =
    currentPillar.subItems.find((item) => item.id === hoveredSubId) ?? null;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        const next = prev ? y > 40 : y > 110;
        if (next) {
          setHoveredSubId(null);
        }
        return next;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setHoveredSubId(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const clearCloseTimer = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimeoutRef.current = setTimeout(() => {
      setHoveredSubId(null);
    }, 170);
  };

  const handleOpenSub = (subId: string) => {
    clearCloseTimer();
    setHoveredSubId(subId);
  };

  const handleSelectStoneFromMenu = (stoneId: string, stoneName: string, toneKey: string) => {
    setHoveredSubId(null);
    window.dispatchEvent(
      new CustomEvent("rygas:select-stone", {
        detail: { stoneId, stoneName, toneKey },
      })
    );
    const el = document.getElementById("granity");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      ref={navRef}
      className="relative w-full"
      onMouseLeave={scheduleClose}
      onMouseEnter={clearCloseTimer}
    >
      {/* TIER 1: Górny pasek informacyjny (Quorn Olive / Sage bar) */}
      <div className="bg-sage text-limestone">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-[11px] tracking-[0.14em] uppercase md:px-10">
          <p className="truncate font-medium">
            {COMPANY.foundedLabel} · Własna pracownia w Pasieczniku · Dolny Śląsk
          </p>
          <div className="hidden items-center gap-6 md:flex">
            <a href="/mapa-kamieni" className="font-semibold opacity-95 transition-opacity hover:opacity-100">
              Mapa kamieni
            </a>
            <a href="/#granity" className="opacity-90 transition-opacity hover:opacity-100">
              Wzornik granitów
            </a>
            <a href="/#proces" className="opacity-90 transition-opacity hover:opacity-100">
              Proces prac
            </a>
            <a href="/#kontakt" className="opacity-90 transition-opacity hover:opacity-100">
              Dojazd i kontakt
            </a>
            <a
              href={COMPANY.phoneHref}
              className="tabular-nums font-semibold opacity-95 transition-opacity hover:opacity-100"
            >
              {COMPANY.phone}
            </a>
          </div>
        </div>
      </div>

      {/* TIER 2: Główny pasek marki (oryginalne czerwone logo RYGAS + 3 filary nawigacji) */}
      <div className="relative overflow-x-clip border-b border-hairline bg-limestone">
        <div className="mx-auto flex h-16 max-w-7xl items-stretch justify-between px-0 md:h-[72px] md:pr-10">
          <div className="relative flex items-stretch">
            {/* Przedłużenie czerwonego tła logo do samej lewej krawędzi na każdej szerokości ekranu */}
            <div
              aria-hidden="true"
              style={{ backgroundColor: "#FF0000" }}
              className="pointer-events-none absolute inset-y-0 right-[calc(100%-2px)] w-[50vw]"
            />
            {/* Oryginalny czerwony blok logo RYGAS */}
            <a
              href="/"
              aria-label="Kamieniarstwo Marcin Rygas — strona główna"
              style={{ backgroundColor: "#FF0000" }}
              className="diag-cut-left relative z-10 flex shrink-0 items-center gap-3 py-2 pl-4 pr-11 text-white transition-opacity hover:opacity-95 md:pl-8 md:pr-14"
            >
              <img
                src="/images/logo-rygas-clean.png"
                alt="Logo Kamieniarstwo Marcin Rygas"
                className="h-9 w-auto object-contain md:h-11"
                loading="eager"
              />
              <div className="leading-tight">
                <span className="block font-sans text-[10px] font-semibold tracking-[0.2em] uppercase text-white/90">
                  Kamieniarstwo
                </span>
                <span className="block font-serif text-xl font-medium tracking-normal text-white md:text-2xl">
                  Marcin Rygas
                </span>
              </div>
            </a>

            {/* 3 główne filary (Quorn SHOP / INSPIRATION / SHOWROOMS pattern) */}
            <nav
              aria-label="Główne filary nawigacji"
              className="hidden items-center gap-2 pl-6 lg:flex"
            >
              {PILLARS.map((pillar) => {
                const isActive = activePillar === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => {
                      setActivePillar(pillar.id);
                      if (isScrolled) {
                        setHoveredSubId(pillar.subItems[0]?.id ?? null);
                      }
                    }}
                    onMouseEnter={() => {
                      setActivePillar(pillar.id);
                      clearCloseTimer();
                    }}
                    className={`relative cursor-pointer px-4 py-2 text-xs font-medium tracking-[0.16em] uppercase transition-colors ${
                      isActive
                        ? "bg-sage/14 text-graphite"
                        : "text-graphite-muted hover:text-graphite"
                    }`}
                  >
                    <span className={isActive ? "organic-underline" : ""}>{pillar.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Prawa strona Tier 2: CTA + Mobile menu */}
          <div className="flex items-center gap-3 pr-4 md:pr-0">
            <a
              href="/#wycena"
              className="hidden border border-sage bg-sage px-5 py-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-limestone transition-colors hover:border-sage-dark hover:bg-sage-dark sm:inline-flex"
            >
              Bezpłatna wycena
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Otwórz menu nawigacji"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-hairline text-graphite lg:hidden"
            >
              <span className="sr-only">Menu</span>
              {mobileOpen ? (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* TIER 3 + Mega-Menu: poza flow dokumentu, aby ukrywanie podmenu przy scrollu nie powodowało podskoku strony */}
      <div className="pointer-events-none absolute inset-x-0 top-full z-20 hidden lg:block">
        <div
          className={`h-11 border-b border-hairline bg-limestone/95 backdrop-blur-sm transition-[transform,opacity] duration-300 ease-out will-change-transform ${
            isScrolled && !hoveredSubId
              ? "pointer-events-none -translate-y-full opacity-0"
              : "pointer-events-auto translate-y-0 opacity-100"
          }`}
        >
          <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-10">
            <ul className="flex items-center gap-8" role="menubar" aria-label="Podmenu kategorii">
              {currentPillar.subItems.map((sub) => {
                const isOpen = hoveredSubId === sub.id;
                return (
                  <li key={sub.id} role="none">
                    <a
                      href={sub.href}
                      role="menuitem"
                      aria-expanded={isOpen}
                      onMouseEnter={() => handleOpenSub(sub.id)}
                      onFocus={() => handleOpenSub(sub.id)}
                      onClick={() => setHoveredSubId(null)}
                      className={`inline-flex items-center gap-1.5 py-3 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors ${
                        isOpen ? "text-graphite" : "text-graphite-muted hover:text-graphite"
                      }`}
                    >
                      <span className={isOpen ? "organic-underline" : ""}>{sub.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>

            <span className="text-[11px] tracking-[0.14em] uppercase text-graphite-muted">
              {COMPANY.address.street} · {COMPANY.hours}
            </span>
          </div>
        </div>

        {/* 2-KARTKOWE PŁYWAJĄCE MEGA-MENU (Quorn Stone signature 2-card floating panel on sand backdrop) */}
        {activeSubItem && (
          <div
            className="nav-drop-enter pointer-events-auto relative z-50 border-b border-hairline bg-limestone-alt/98 py-7 shadow-xl backdrop-blur-md"
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
          >
          <div className="mx-auto grid max-w-7xl grid-cols-12 gap-6 px-10">
            {/* Lewa karta pływająca (~25%): Kategoria + Szybkie linki + Concierge */}
            <div className="col-span-3 flex flex-col justify-between border border-hairline bg-limestone p-7">
              <div>
                <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-sage">
                  {currentPillar.label}
                </p>
                <h3 className="mt-2 font-serif text-3xl leading-[1.1] text-graphite">
                  {activeSubItem.categoryTitle}
                </h3>

                <ul className="mt-5 space-y-2.5 border-t border-hairline pt-5">
                  {activeSubItem.quickLinks.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={() => setHoveredSubId(null)}
                        className="font-serif text-lg text-graphite-muted transition-colors hover:text-graphite"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-hairline pt-5">
                <p className="font-serif text-lg italic text-graphite">Potrzebujesz porady?</p>
                <p className="mt-1 text-xs leading-relaxed text-graphite-muted">
                  Doradzimy w doborze granitu i proporcji bez zobowiązań.
                </p>
                <a
                  href={COMPANY.phoneHref}
                  className="organic-underline mt-3 tabular-nums text-xs font-medium tracking-[0.12em] uppercase text-graphite"
                >
                  Zadzwoń: {COMPANY.phone}
                </a>
              </div>
            </div>

            {/* Prawa karta pływająca (~75%): Fasety + Próbki kamienia + Zdjęcie portretowe 4:5 */}
            <div className="col-span-9 grid grid-cols-12 gap-8 border border-hairline bg-limestone p-7">
              {/* Kolumna 1: Zakres / Fasety */}
              <div className="col-span-4">
                <p className="mb-4 text-[11px] font-semibold tracking-[0.18em] uppercase text-graphite-muted">
                  {activeSubItem.facetTitle}
                </p>
                <ul className="space-y-3.5">
                  {activeSubItem.facetItems.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        onClick={() => setHoveredSubId(null)}
                        className="group block"
                      >
                        <span className="block text-sm font-medium text-graphite transition-colors group-hover:text-sage">
                          {item.label}
                        </span>
                        <span className="block text-xs text-graphite-muted">{item.note}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Kolumna 2: Odcienie granitu z próbnikami (Quorn hand-painted swatch facet) */}
              <div className="col-span-4 border-l border-hairline pl-7">
                <p className="mb-4 text-[11px] font-semibold tracking-[0.18em] uppercase text-graphite-muted">
                  Kolorystyka granitu
                </p>
                <ul className="space-y-2.5">
                  {GRANITES.map((stone) => (
                    <li key={stone.id}>
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectStoneFromMenu(stone.id, stone.name, stone.toneKey)
                        }
                        className="group flex w-full cursor-pointer items-center gap-3 text-left"
                      >
                        <span
                          className="h-5 w-7 shrink-0 border border-hairline transition-transform group-hover:scale-105"
                          style={{ background: stone.textureStyle }}
                          aria-hidden="true"
                        />
                        <span className="text-sm text-graphite transition-colors group-hover:text-sage">
                          {stone.name}
                        </span>
                        <span className="ml-auto text-[10px] tracking-[0.12em] uppercase text-graphite-muted">
                          {stone.tone}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Kolumna 3: Zdjęcie portretowe 4:5 (Quorn lifestyle preview) */}
              <div className="col-span-4 flex flex-col justify-between">
                <a
                  href={activeSubItem.featuredHref}
                  onClick={() => setHoveredSubId(null)}
                  className="group block"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden border border-hairline bg-limestone-alt">
                    <img
                      src={activeSubItem.featuredImage}
                      alt={activeSubItem.featuredCaption}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="mt-3 font-serif text-lg text-graphite transition-colors group-hover:text-sage">
                    {activeSubItem.featuredCaption}
                  </p>
                  <span className="organic-underline mt-1 text-[11px] font-medium tracking-[0.14em] uppercase text-graphite-muted">
                    Zobacz realizacje →
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Mobilne menu rozwijane */}
      {mobileOpen && (
        <div className="border-b border-hairline bg-limestone px-6 py-6 shadow-lg lg:hidden">
          <div className="space-y-6">
            {PILLARS.map((pillar) => (
              <div key={pillar.id} className="border-b border-hairline pb-5 last:border-b-0 last:pb-0">
                <p className="mb-3 text-[11px] font-semibold tracking-[0.2em] uppercase text-sage">
                  {pillar.label}
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {pillar.subItems.map((sub) => (
                    <a
                      key={sub.id}
                      href={sub.href}
                      onClick={() => setMobileOpen(false)}
                      className="font-serif text-lg text-graphite hover:text-sage"
                    >
                      {sub.label}
                    </a>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex flex-col gap-3 pt-2">
              <a
                href="#wycena"
                onClick={() => setMobileOpen(false)}
                className="block border border-sage bg-sage px-5 py-3 text-center text-xs font-medium tracking-[0.16em] uppercase text-limestone"
              >
                Oblicz wstępną wycenę
              </a>
              <a
                href={COMPANY.phoneHref}
                className="block border border-hairline px-5 py-3 text-center tabular-nums text-xs font-medium tracking-[0.14em] uppercase text-graphite"
              >
                Zadzwoń: {COMPANY.phone}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
