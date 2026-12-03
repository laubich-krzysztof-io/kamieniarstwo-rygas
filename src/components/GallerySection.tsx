import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_ITEMS, type GalleryItem } from '../data/gallery';
import { GRANITES } from '../data/granites';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

type FilterType = 'all' | 'nagrobki' | 'blaty-schody';
type GridViewMode = 'lifestyle' | 'stone';

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'Wszystkie' },
  { id: 'nagrobki', label: 'Nagrobki' },
  { id: 'blaty-schody', label: 'Blaty i schody' },
];

const SHOWCASE_ITEMS = GALLERY_ITEMS.slice(0, 4);

const getStoneById = (stoneId: string) =>
  GRANITES.find((g) => g.id === stoneId) ?? GRANITES[0];

export default function GallerySection() {
  const [activeShowcaseId, setActiveShowcaseId] = useState<string>(SHOWCASE_ITEMS[0].id);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [viewMode, setViewMode] = useState<GridViewMode>('lifestyle');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [missingImages, setMissingImages] = useState<Record<string, boolean>>({});
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const activeShowcase =
    SHOWCASE_ITEMS.find((item) => item.id === activeShowcaseId) ?? SHOWCASE_ITEMS[0];
  const activeShowcaseStone = getStoneById(activeShowcase.stoneId);

  const filteredItems =
    activeFilter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.filterGroup === activeFilter);

  const counts: Record<FilterType, number> = {
    all: GALLERY_ITEMS.length,
    nagrobki: GALLERY_ITEMS.filter((i) => i.filterGroup === 'nagrobki').length,
    'blaty-schody': GALLERY_ITEMS.filter((i) => i.filterGroup === 'blaty-schody').length,
  };

  const selectedIndex = selectedItem
    ? filteredItems.findIndex((item) => item.id === selectedItem.id)
    : -1;

  // GSAP scroll reveal on grid cards
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !gridRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gridRef.current?.querySelectorAll('[data-quorn-card]');
      if (!cards || cards.length === 0) return;

      gsap.fromTo(
        cards,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, []);

  const handleFilterChange = (filterId: FilterType) => {
    if (filterId === activeFilter) return;
    setActiveFilter(filterId);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !gridRef.current) return;

    requestAnimationFrame(() => {
      const cards = gridRef.current?.querySelectorAll('[data-quorn-card]');
      if (!cards || cards.length === 0) return;
      gsap.fromTo(
        cards,
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    });
  };

  // Lightbox keyboard navigation & scroll lock
  useEffect(() => {
    if (!selectedItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedItem(null);
      } else if (event.key === 'ArrowRight' && filteredItems.length > 1) {
        setSelectedItem(filteredItems[(selectedIndex + 1) % filteredItems.length]);
      } else if (event.key === 'ArrowLeft' && filteredItems.length > 1) {
        setSelectedItem(
          filteredItems[(selectedIndex - 1 + filteredItems.length) % filteredItems.length]
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedItem, selectedIndex, filteredItems]);

  const handleUseInCalculator = (item: GalleryItem) => {
    window.dispatchEvent(
      new CustomEvent('rygas:select-realization', {
        detail: {
          category: item.category,
          style: item.style,
          toneKey: item.toneKey,
          stoneId: item.stoneId,
          stoneName: item.stoneName,
        },
      })
    );
    setSelectedItem(null);
    const target = document.getElementById('wycena');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section ref={sectionRef} id="realizacje" className="border-b border-hairline">
      {/* CZĘŚĆ A: Interaktywny Case Study Showcase (Quorn "Step inside a Quorn Stone home" — #F3EEE5) */}
      <div className="border-b border-hairline bg-limestone-alt py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          {/* Górny rząd: Tytuł redakcyjny + 4 poziome miniatury wyboru */}
          <div className="mb-12 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="mb-3 text-[11px] font-medium tracking-[0.22em] uppercase text-sage">
                Wybrane realizacje · Dolny Śląsk
              </p>
              <h2 className="font-serif text-4xl leading-[1.06] text-graphite md:text-5xl">
                Zajrzyj do naszych <em>realizacji</em>
              </h2>
            </div>

            {/* 4 miniatury przełączające aktywny projekt */}
            <div
              className="grid grid-cols-4 gap-3 lg:col-span-7"
              role="tablist"
              aria-label="Wyróżnione projekty"
            >
              {SHOWCASE_ITEMS.map((item, idx) => {
                const isActive = item.id === activeShowcase.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveShowcaseId(item.id)}
                    className={`group relative aspect-[16/10] cursor-pointer overflow-hidden border transition-all ${
                      isActive
                        ? 'border-sage ring-2 ring-sage/35'
                        : 'border-hairline opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute bottom-1.5 left-1.5 bg-graphite/75 px-1.5 py-0.5 tabular-nums text-[9px] tracking-[0.14em] text-limestone">
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dolny rząd 50/50: Podwójna ramka z pływającą pigułką kamienia + Historia projektu */}
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <div className="editorial-double-frame">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand">
                  <img
                    src={activeShowcase.image}
                    alt={`${activeShowcase.title} — ${activeShowcase.location}`}
                    className="h-full w-full object-cover transition-transform duration-700"
                  />

                  {/* Pływająca pigułka z próbnikiem kamienia (Quorn "View featured tiles +" card) */}
                  <button
                    type="button"
                    onClick={() => setSelectedItem(activeShowcase)}
                    className="group absolute right-4 top-4 z-10 inline-flex cursor-pointer items-center gap-3 border border-hairline bg-limestone/95 px-3.5 py-2.5 text-left shadow-md backdrop-blur-xs transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <span
                      className="h-9 w-9 shrink-0 border border-hairline"
                      style={{ background: activeShowcaseStone.textureStyle }}
                      aria-hidden="true"
                    />
                    <span className="leading-tight">
                      <span className="block text-[9px] font-semibold tracking-[0.18em] uppercase text-sage">
                        Użyty kamień +
                      </span>
                      <span className="mt-0.5 block font-serif text-base text-graphite group-hover:text-sage">
                        {activeShowcase.stoneName}
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-sage">
                {activeShowcase.categoryLabel} · {activeShowcase.location} · {activeShowcase.year}
              </p>
              <h3 className="mt-3 font-serif text-3xl leading-[1.1] text-graphite md:text-[2.45rem]">
                {activeShowcase.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-graphite-muted md:text-base">
                {activeShowcase.description}
              </p>

              <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5 text-xs">
                <div>
                  <dt className="tracking-[0.14em] uppercase text-graphite-muted">Granit</dt>
                  <dd className="mt-1 font-medium text-graphite">{activeShowcase.stoneName}</dd>
                </div>
                <div>
                  <dt className="tracking-[0.14em] uppercase text-graphite-muted">Wykończenie</dt>
                  <dd className="mt-1 font-medium text-graphite">{activeShowcase.finish}</dd>
                </div>
                <div>
                  <dt className="tracking-[0.14em] uppercase text-graphite-muted">Wymiary</dt>
                  <dd className="mt-1 tabular-nums font-medium text-graphite">
                    {activeShowcase.dimensions}
                  </dd>
                </div>
                <div>
                  <dt className="tracking-[0.14em] uppercase text-graphite-muted">Detal</dt>
                  <dd className="mt-1 font-medium text-graphite">{activeShowcase.highlight}</dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => setSelectedItem(activeShowcase)}
                  className="cursor-pointer border border-sage bg-sage px-6 py-3 text-[11px] font-medium tracking-[0.16em] uppercase text-limestone transition-colors hover:border-sage-dark hover:bg-sage-dark"
                >
                  Powiększ projekt
                </button>
                <button
                  type="button"
                  onClick={() => handleUseInCalculator(activeShowcase)}
                  className="organic-underline cursor-pointer text-xs font-medium tracking-[0.14em] uppercase text-graphite hover:text-sage"
                >
                  Wyceń podobną realizację →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CZĘŚĆ B: Katalog 4-kolumnowy 4:5 z przełącznikiem WIDOK: REALIZACJA / KAMIEŃ (Quorn Collection Grid) */}
      <div className="bg-limestone py-24 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          {/* Pasek narzędziowy katalogu (Filtry + przełącznik widoku LIFESTYLE / PRODUCT) */}
          <div className="mb-12 flex flex-col justify-between gap-6 border-b border-hairline pb-6 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-6" role="tablist" aria-label="Filtr kategorii realizacji">
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleFilterChange(filter.id)}
                    className={`inline-flex cursor-pointer items-baseline gap-2 pb-1 text-xs font-medium tracking-[0.16em] uppercase transition-colors ${
                      isActive
                        ? 'organic-underline text-graphite'
                        : 'text-graphite-muted hover:text-graphite'
                    }`}
                  >
                    <span>{filter.label}</span>
                    <span className="tabular-nums text-[10px] text-sage">
                      {String(counts[filter.id]).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quorn Signature: Global Image View Toggle (REALIZACJA / KAMIEŃ) */}
            <div className="flex items-center gap-3 self-start md:self-auto">
              <span className="text-[11px] tracking-[0.14em] uppercase text-graphite-muted">
                Widok zdjęć
              </span>
              <div
                className="inline-flex border border-hairline bg-limestone-alt/70 p-0.5"
                role="group"
                aria-label="Tryb wyświetlania kafelków"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('lifestyle')}
                  aria-pressed={viewMode === 'lifestyle'}
                  className={`cursor-pointer px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                    viewMode === 'lifestyle'
                      ? 'bg-sage text-limestone'
                      : 'text-graphite-muted hover:text-graphite'
                  }`}
                >
                  Realizacja
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('stone')}
                  aria-pressed={viewMode === 'stone'}
                  className={`cursor-pointer px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors ${
                    viewMode === 'stone'
                      ? 'bg-sage text-limestone'
                      : 'text-graphite-muted hover:text-graphite'
                  }`}
                >
                  Kamień
                </button>
              </div>
            </div>
          </div>

          {/* Równa 4-kolumnowa siatka portretowa 4:5 (zero pustych dziur, idealny rytm 4×2 lub 4×1) */}
          <div
            ref={gridRef}
            className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filteredItems.map((item) => {
              const stone = getStoneById(item.stoneId);
              const isMissing = missingImages[item.id];

              return (
                <article key={item.id} data-quorn-card className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sage"
                  >
                    {/* Kadr portretowy 4:5 (Quorn ~0.79 ratio, ostre 0px narożniki) */}
                    <div
                      className="relative aspect-[4/5] w-full overflow-hidden border border-hairline bg-limestone-alt"
                      style={{ background: stone.textureStyle }}
                    >
                      {viewMode === 'lifestyle' && !isMissing ? (
                        <img
                          src={item.image}
                          alt={`${item.title} — ${item.location}`}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          loading="lazy"
                          onError={() =>
                            setMissingImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                        />
                      ) : (
                        /* Widok makro kamienia (Quorn "PRODUCT" view) */
                        <div className="relative flex h-full w-full flex-col justify-end p-5">
                          <img
                            src={stone.image}
                            alt={`Granit ${stone.name} (${stone.origin})`}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            loading="lazy"
                          />
                          <div className="stone-finish-overlay pointer-events-none absolute inset-0" />
                          <div className="relative z-10 border border-limestone/25 bg-graphite/75 p-3.5 text-limestone backdrop-blur-xs">
                            <p className="text-[10px] tracking-[0.18em] uppercase text-limestone/80">
                              {stone.origin}
                            </p>
                            <p className="mt-1 font-serif text-xl">{stone.name}</p>
                            <p className="mt-0.5 text-[11px] text-limestone/80">{item.finish}</p>
                          </div>
                        </div>
                      )}

                      {/* Górny lewy znacznik kategorii na ciepłym tle (Quorn badge) */}
                      <span className="absolute left-3 top-3 z-10 bg-limestone-alt/95 px-2.5 py-1 text-[10px] font-medium tracking-[0.15em] uppercase text-graphite">
                        {item.categoryLabel}
                      </span>
                    </div>

                    {/* Czysta hierarchia typograficzna pod zdjęciem */}
                    <h3 className="mt-4 font-serif text-[1.45rem] leading-[1.18] text-graphite transition-colors group-hover:text-sage">
                      {item.title}
                    </h3>

                    <p className="mt-1.5 text-xs text-graphite-muted">
                      Granit <span className="font-medium text-graphite">{item.stoneName}</span> ·{' '}
                      {item.location}
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-hairline pt-3 text-[11px]">
                      <span className="tabular-nums text-graphite-muted">{item.dimensions}</span>
                      <span className="font-medium tracking-[0.12em] uppercase text-sage transition-colors group-hover:text-graphite">
                        Szczegóły +
                      </span>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* CZĘŚĆ C: Lightbox 2-Up (Quorn PDP motif: Realizacja obok faktury kamienia + specyfikacja) */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/80 p-4 backdrop-blur-sm md:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-hairline bg-limestone p-6 shadow-2xl md:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-hairline pb-5">
              <div>
                <p className="inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] uppercase text-sage">
                  <span className="tabular-nums text-graphite">
                    {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                    {String(filteredItems.length).padStart(2, '0')}
                  </span>
                  <span>·</span>
                  <span>
                    {selectedItem.categoryLabel} · {selectedItem.location} · {selectedItem.year}
                  </span>
                </p>
                <h3
                  id="lightbox-title"
                  className="mt-1.5 font-serif text-3xl leading-[1.1] text-graphite md:text-4xl"
                >
                  {selectedItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {filteredItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedItem(
                          filteredItems[
                            (selectedIndex - 1 + filteredItems.length) % filteredItems.length
                          ]
                        )
                      }
                      aria-label="Poprzednia realizacja"
                      className="min-h-[42px] min-w-[42px] cursor-pointer border border-hairline px-3 py-1.5 text-sm text-graphite transition-colors hover:border-sage hover:bg-sage hover:text-limestone"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedItem(filteredItems[(selectedIndex + 1) % filteredItems.length])
                      }
                      aria-label="Następna realizacja"
                      className="min-h-[42px] min-w-[42px] cursor-pointer border border-hairline px-3 py-1.5 text-sm text-graphite transition-colors hover:border-sage hover:bg-sage hover:text-limestone"
                    >
                      →
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Zamknij podgląd"
                  className="min-h-[42px] min-w-[42px] cursor-pointer border border-hairline px-3 py-1.5 text-lg leading-none text-graphite transition-colors hover:border-sage hover:bg-sage hover:text-limestone"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Side-by-side 2-Up Gallery: Realizacja + Faktura użytego granitu */}
            <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-hairline bg-limestone-alt md:col-span-8">
                {!missingImages[selectedItem.id] && (
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.title}
                    className="h-full w-full object-cover"
                    onError={() =>
                      setMissingImages((prev) => ({ ...prev, [selectedItem.id]: true }))
                    }
                  />
                )}
              </div>

              <div
                className="relative flex min-h-[200px] flex-col justify-between border border-hairline p-5 md:col-span-4"
                style={{ background: getStoneById(selectedItem.stoneId).textureStyle }}
              >
                <span className="self-start bg-limestone/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase text-graphite">
                  Próbka kamienia
                </span>
                <div className="border border-limestone/25 bg-graphite/80 p-4 text-limestone backdrop-blur-xs">
                  <p className="text-[10px] tracking-[0.16em] uppercase text-limestone/75">
                    {getStoneById(selectedItem.stoneId).origin}
                  </p>
                  <p className="mt-1 font-serif text-2xl">{selectedItem.stoneName}</p>
                  <p className="mt-1 text-xs text-limestone/85">{selectedItem.finish}</p>
                </div>
              </div>
            </div>

            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-sage">
                  {selectedItem.highlight}
                </p>
                <p className="mt-3 text-base leading-relaxed text-graphite-muted">
                  {selectedItem.description}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-hairline bg-limestone-alt/60 p-5 text-sm md:col-span-5 md:border md:border-hairline">
                <div>
                  <dt className="text-[10px] tracking-[0.16em] uppercase text-graphite-muted">
                    Kamień
                  </dt>
                  <dd className="mt-0.5 font-medium text-graphite">{selectedItem.stoneName}</dd>
                </div>
                <div>
                  <dt className="text-[10px] tracking-[0.16em] uppercase text-graphite-muted">
                    Wykończenie
                  </dt>
                  <dd className="mt-0.5 font-medium text-graphite">{selectedItem.finish}</dd>
                </div>
                <div>
                  <dt className="text-[10px] tracking-[0.16em] uppercase text-graphite-muted">
                    Styl
                  </dt>
                  <dd className="mt-0.5 font-medium capitalize text-graphite">
                    {selectedItem.style}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] tracking-[0.16em] uppercase text-graphite-muted">
                    Wymiary
                  </dt>
                  <dd className="mt-0.5 tabular-nums font-medium text-graphite">
                    {selectedItem.dimensions}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
              <span className="hidden text-xs text-graphite-muted sm:inline">
                Nawigacja klawiaturą: ← / → oraz Esc
              </span>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="cursor-pointer border border-hairline px-6 py-3 text-xs font-medium tracking-[0.14em] uppercase text-graphite transition-colors hover:border-graphite"
                >
                  Zamknij
                </button>
                <button
                  type="button"
                  onClick={() => handleUseInCalculator(selectedItem)}
                  className="cursor-pointer border border-sage bg-sage px-6 py-3 text-xs font-medium tracking-[0.16em] uppercase text-limestone transition-colors hover:border-sage-dark hover:bg-sage-dark"
                >
                  Wyceń podobną realizację →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
