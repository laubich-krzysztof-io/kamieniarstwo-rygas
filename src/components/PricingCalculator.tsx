import React, { useEffect, useMemo, useState } from 'react';
import { COMPANY } from '../data/company';
import {
  GALLERY_ITEMS,
  type RealizationCategory,
  type RealizationStyle,
} from '../data/gallery';
import { GRANITES } from '../data/granites';
import {
  ADDON_OPTIONS,
  CATEGORY_LABELS,
  SIZE_OPTIONS,
  STONE_TONE_MULTIPLIERS,
  STYLE_OPTIONS,
  calculatePriceRange,
  type StoneSelectionKey,
} from '../data/pricingConfig';

type StepNumber = 1 | 2 | 3 | 4;

const STEPS: { num: StepNumber; label: string }[] = [
  { num: 1, label: 'Kategoria' },
  { num: 2, label: 'Gabaryt i styl' },
  { num: 3, label: 'Kamień i dodatki' },
  { num: 4, label: 'Wynik i kontakt' },
];

const formatCurrency = (value: number) =>
  value.toLocaleString('pl-PL').replace(/\s/g, ' ') + ' zł';

export default function PricingCalculator() {
  const [step, setStep] = useState<StepNumber>(1);
  const [category, setCategory] = useState<RealizationCategory>('nagrobki');
  const [sizeId, setSizeId] = useState<string>(SIZE_OPTIONS.nagrobki[0].id);
  const [style, setStyle] = useState<RealizationStyle>('klasyczny');
  const [tone, setTone] = useState<StoneSelectionKey>('light');
  const [selectedStoneName, setSelectedStoneName] = useState<string | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['pomiar-montaz']);

  // Formularz kontaktowy (tryb demo)
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientCity, setClientCity] = useState('');
  const [clientNote, setClientNote] = useState('');
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  // Zmiana kategorii resetuje gabaryt do pierwszego dla tej kategorii i filtruje dodatki
  const handleCategoryChange = (nextCategory: RealizationCategory) => {
    setCategory(nextCategory);
    setSizeId(SIZE_OPTIONS[nextCategory][0].id);
    setSelectedAddons((prev) =>
      prev.filter((addonId) => {
        const addon = ADDON_OPTIONS.find((a) => a.id === addonId);
        return addon ? addon.categories.includes(nextCategory) : false;
      })
    );
    setDemoSubmitted(false);
  };

  // Nasłuch na wybór kamienia ze wzornika (#granity) oraz z galerii (#realizacje)
  useEffect(() => {
    const onSelectStone = (event: Event) => {
      const customEvent = event as CustomEvent<{
        stoneId?: string;
        toneKey?: StoneSelectionKey;
        stoneName?: string;
      }>;
      const { toneKey, stoneName } = customEvent.detail ?? {};
      if (toneKey && toneKey in STONE_TONE_MULTIPLIERS) {
        setTone(toneKey);
      }
      if (stoneName) {
        setSelectedStoneName(stoneName);
      }
      setStep(3);
      setDemoSubmitted(false);
    };

    const onSelectRealization = (event: Event) => {
      const customEvent = event as CustomEvent<{
        category?: RealizationCategory;
        style?: RealizationStyle;
        toneKey?: StoneSelectionKey;
        stoneName?: string;
      }>;
      const detail = customEvent.detail ?? {};
      if (detail.category) {
        handleCategoryChange(detail.category);
      }
      if (detail.style) {
        setStyle(detail.style);
      }
      if (detail.toneKey && detail.toneKey in STONE_TONE_MULTIPLIERS) {
        setTone(detail.toneKey);
      }
      if (detail.stoneName) {
        setSelectedStoneName(detail.stoneName);
      }
      setStep(2);
      setDemoSubmitted(false);
    };

    window.addEventListener('rygas:select-stone', onSelectStone);
    window.addEventListener('rygas:select-realization', onSelectRealization);
    return () => {
      window.removeEventListener('rygas:select-stone', onSelectStone);
      window.removeEventListener('rygas:select-realization', onSelectRealization);
    };
  }, []);

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const priceRange = useMemo(
    () => calculatePriceRange(category, sizeId, tone, selectedAddons),
    [category, sizeId, tone, selectedAddons]
  );

  const currentSize =
    SIZE_OPTIONS[category].find((item) => item.id === sizeId) ?? SIZE_OPTIONS[category][0];

  const availableAddons = useMemo(
    () => ADDON_OPTIONS.filter((addon) => addon.categories.includes(category)),
    [category]
  );

  // Automatyczne dopasowanie 2-3 realizacji z gallery.ts
  const matchedRealizations = useMemo(() => {
    const scored = GALLERY_ITEMS.map((item) => {
      let score = 0;
      if (item.category === category) score += 4;
      if (item.style === style) score += 2;
      if (tone !== 'consult' && item.toneKey === tone) score += 2;
      if (selectedStoneName && item.stoneName.toLowerCase() === selectedStoneName.toLowerCase()) {
        score += 3;
      }
      return { item, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((entry) => entry.item);
  }, [category, style, tone, selectedStoneName]);

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) return;
    setDemoSubmitted(true);
  };

  return (
    <section id="wycena" className="border-b border-hairline py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="mb-14 flex flex-col justify-between gap-6 border-b border-hairline pb-10 md:flex-row md:items-end">
          <div>
            <p className="mb-3 text-xs font-medium tracking-[0.2em] uppercase text-bronze">
              Kalkulator orientacyjny
            </p>
            <h2 className="font-serif text-4xl text-graphite md:text-5xl">
              Kreator wstępnej wyceny
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-graphite-muted">
            W czterech krokach obliczysz orientacyjne widełki brutto dla swojej realizacji oraz zobaczysz dopasowane przykłady z naszej pracowni.
          </p>
        </div>

        {/* Pasek kroków */}
        <div className="mb-12 grid grid-cols-2 border-t border-l border-hairline md:grid-cols-4">
          {STEPS.map((item) => {
            const isCurrent = step === item.num;
            const isPast = step > item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setStep(item.num)}
                className={`cursor-pointer border-r border-b border-hairline px-5 py-4 text-left transition-colors ${
                  isCurrent
                    ? 'bg-graphite text-limestone'
                    : isPast
                    ? 'bg-limestone-alt text-graphite hover:bg-hairline/40'
                    : 'bg-limestone text-graphite-muted hover:text-graphite'
                }`}
              >
                <span className="block text-[11px] tracking-[0.16em] uppercase opacity-75">
                  Krok 0{item.num}
                </span>
                <span className="mt-1 block font-serif text-xl">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-12 lg:grid-cols-12">
          {/* Lewa kolumna: kroki wyboru */}
          <div className="lg:col-span-7">
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-serif text-3xl text-graphite">
                    1. Wybierz rodzaj realizacji
                  </h3>
                  <p className="mt-2 text-base text-graphite-muted">
                    Określ główny zakres prac kamieniarskich.
                  </p>
                </div>

                <div className="space-y-4">
                  {(Object.keys(CATEGORY_LABELS) as RealizationCategory[]).map((catKey) => {
                    const isSelected = category === catKey;
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => handleCategoryChange(catKey)}
                        className={`flex w-full cursor-pointer items-center justify-between border px-6 py-5 text-left transition-colors ${
                          isSelected
                            ? 'border-graphite bg-limestone-alt'
                            : 'border-hairline bg-limestone hover:border-graphite'
                        }`}
                      >
                        <div>
                          <span className="block font-serif text-2xl text-graphite">
                            {CATEGORY_LABELS[catKey]}
                          </span>
                          <span className="mt-1 block text-sm text-graphite-muted">
                            {catKey === 'nagrobki' &&
                              'Pomniki pojedyncze, podwójne, grobowce rodzinne i urnowe'}
                            {catKey === 'blaty' &&
                              'Blaty na wymiar z otworami pod zlew i płytę indukcyjną'}
                            {catKey === 'schody' &&
                              'Stopnie wewnętrzne i zewnętrzne, podstopnice oraz parapety'}
                          </span>
                        </div>
                        <span
                          className={`ml-4 text-xs font-medium tracking-[0.14em] uppercase ${
                            isSelected ? 'text-bronze' : 'text-graphite-muted'
                          }`}
                        >
                          {isSelected ? 'Wybrano' : 'Wybierz'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                  >
                    Dalej: Gabaryt i styl →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <h3 className="font-serif text-3xl text-graphite">
                    2. Określ gabaryt i styl
                  </h3>
                  <p className="mt-2 text-base text-graphite-muted">
                    Wybierz przybliżony wymiar oraz preferowaną linię wzorniczą.
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                    Gabaryt / wariant ({CATEGORY_LABELS[category]})
                  </p>
                  {SIZE_OPTIONS[category].map((option) => {
                    const isSelected = sizeId === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSizeId(option.id)}
                        className={`flex w-full cursor-pointer items-center justify-between border px-6 py-4 text-left transition-colors ${
                          isSelected
                            ? 'border-graphite bg-limestone-alt'
                            : 'border-hairline hover:border-graphite'
                        }`}
                      >
                        <div>
                          <span className="block font-serif text-2xl text-graphite">
                            {option.label}
                          </span>
                          <span className="mt-0.5 block text-sm text-graphite-muted">
                            {option.detail}
                          </span>
                        </div>
                        <span className="ml-4 shrink-0 text-sm font-medium text-graphite">
                          od {formatCurrency(option.basePrice)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3 border-t border-hairline pt-6">
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                    Styl wykończenia
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {STYLE_OPTIONS.map((styleOpt) => {
                      const isSelected = style === styleOpt.id;
                      return (
                        <button
                          key={styleOpt.id}
                          type="button"
                          onClick={() => setStyle(styleOpt.id)}
                          className={`cursor-pointer border p-5 text-left transition-colors ${
                            isSelected
                              ? 'border-graphite bg-limestone-alt'
                              : 'border-hairline hover:border-graphite'
                          }`}
                        >
                          <span className="block font-serif text-2xl text-graphite">
                            {styleOpt.label}
                          </span>
                          <span className="mt-1.5 block text-sm leading-relaxed text-graphite-muted">
                            {styleOpt.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="cursor-pointer border border-hairline px-6 py-4 text-xs font-medium tracking-[0.14em] uppercase text-graphite hover:border-graphite"
                  >
                    ← Wstecz
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                  >
                    Dalej: Kamień i dodatki →
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8">
                <div>
                  <h3 className="font-serif text-3xl text-graphite">
                    3. Wybierz odcień kamienia i dodatki
                  </h3>
                  <p className="mt-2 text-base text-graphite-muted">
                    Rodzaj granitu wpływa na cenę materiału, a dodatki uzupełniają zakres prac.
                  </p>
                </div>

                {selectedStoneName && (
                  <div className="flex items-center justify-between border border-bronze bg-limestone-alt px-5 py-3 text-sm">
                    <span>
                      Wybrany granit ze wzornika:{' '}
                      <strong className="font-medium text-graphite">{selectedStoneName}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedStoneName(null)}
                      className="cursor-pointer text-xs tracking-wider uppercase text-bronze underline"
                    >
                      Wyczyść
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                    Klasa kolorystyczna granitu
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(Object.keys(STONE_TONE_MULTIPLIERS) as StoneSelectionKey[]).map((key) => {
                      const item = STONE_TONE_MULTIPLIERS[key];
                      const isSelected = tone === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setTone(key);
                            if (key === 'consult') {
                              setSelectedStoneName(null);
                            } else {
                              const matching = GRANITES.find((g) => g.toneKey === key);
                              if (
                                selectedStoneName &&
                                !GRANITES.some(
                                  (g) => g.name === selectedStoneName && g.toneKey === key
                                )
                              ) {
                                setSelectedStoneName(matching ? matching.name : null);
                              }
                            }
                          }}
                          className={`cursor-pointer border p-4 text-left transition-colors ${
                            isSelected
                              ? 'border-graphite bg-limestone-alt'
                              : 'border-hairline hover:border-graphite'
                          }`}
                        >
                          <span className="block font-medium text-graphite">{item.label}</span>
                          <span className="mt-1 block text-xs text-graphite-muted">
                            {item.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 border-t border-hairline pt-6">
                  <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                    Prace i elementy dodatkowe
                  </p>
                  <div className="space-y-3">
                    {availableAddons.map((addon) => {
                      const isChecked = selectedAddons.includes(addon.id);
                      return (
                        <label
                          key={addon.id}
                          className={`flex cursor-pointer items-center justify-between border px-5 py-4 transition-colors ${
                            isChecked
                              ? 'border-graphite bg-limestone-alt'
                              : 'border-hairline hover:border-graphite'
                          }`}
                        >
                          <span className="flex items-center gap-4">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleAddon(addon.id)}
                              className="h-4 w-4 accent-graphite"
                            />
                            <span className="text-base text-graphite">{addon.label}</span>
                          </span>
                          <span className="ml-4 shrink-0 text-sm font-medium text-graphite">
                            +{formatCurrency(addon.price)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="cursor-pointer border border-hairline px-6 py-4 text-xs font-medium tracking-[0.14em] uppercase text-graphite hover:border-graphite"
                  >
                    ← Wstecz
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                  >
                    Zobacz wynik wyceny →
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-10">
                <div className="border border-graphite bg-limestone-alt p-8">
                  <p className="text-xs font-medium tracking-[0.18em] uppercase text-bronze">
                    Orientacyjny koszt brutto
                  </p>
                  <p className="mt-3 font-serif text-4xl text-graphite md:text-5xl">
                    {formatCurrency(priceRange.min)} – {formatCurrency(priceRange.max)}
                  </p>
                  <p className="mt-3 text-base leading-relaxed text-graphite-muted">
                    Wycena obejmuje tolerancję ±10% zaokrągloną do pełnych 100 zł. Ostateczną kwotę potwierdzamy po bezpłatnym pomiarze i obejrzeniu wybranych płyt w pracowni.
                  </p>
                </div>

                {/* Dopasowane realizacje z gallery.ts */}
                <div>
                  <h3 className="font-serif text-3xl text-graphite">
                    Dopasowane realizacje z naszej pracowni
                  </h3>
                  <p className="mt-1 text-sm text-graphite-muted">
                    Wybrane automatycznie na podstawie wybranej kategorii, stylu oraz tonacji kamienia.
                  </p>
                  <div className="mt-6 grid gap-6 sm:grid-cols-3">
                    {matchedRealizations.map((item) => (
                      <div key={item.id} className="border border-hairline p-4">
                        <div
                          className="mb-3 aspect-[4/3] w-full border border-hairline"
                          style={{ background: item.placeholderTone }}
                        />
                        <p className="text-[11px] tracking-[0.14em] uppercase text-bronze">
                          {item.location} · {item.style}
                        </p>
                        <h4 className="mt-1 font-serif text-xl text-graphite">{item.title}</h4>
                        <p className="mt-1 text-xs text-graphite-muted">
                          {item.stoneName} · {item.dimensions}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Slot pod jutrzejsze podpięcie Doradcy AI (Poziom 2) */}
                <div
                  data-ai-advisor-slot="poziom-2"
                  className="flex flex-col justify-between gap-4 border border-hairline bg-limestone p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                      Moduł przygotowany · Poziom 2
                    </p>
                    <h4 className="mt-1 font-serif text-2xl text-graphite">
                      Doradca AI ds. doboru kamienia i wymiarów
                    </h4>
                    <p className="mt-1 text-sm text-graphite-muted">
                      Miejsce zarezerwowane na interaktywną konsultację z asystentem pracowni.
                    </p>
                  </div>
                  <button
                    type="button"
                    id="ai-advisor-trigger"
                    disabled
                    title="Moduł zostanie aktywowany w kolejnym etapie"
                    className="shrink-0 cursor-not-allowed border border-hairline px-5 py-3 text-xs font-medium tracking-[0.14em] uppercase text-graphite-muted opacity-75"
                  >
                    Doradca AI (wkrótce)
                  </button>
                </div>

                {/* Formularz kontaktowy (tryb demo) */}
                <div className="border-t border-hairline pt-8">
                  <h3 className="font-serif text-3xl text-graphite">
                    Wyślij zapytanie o dokładną wycenę
                  </h3>
                  <p className="mt-1 text-sm text-graphite-muted">
                    Formularz działa obecnie w trybie demonstracyjnym — najszybciej skontaktujesz się telefonicznie pod numerem{' '}
                    <a href={COMPANY.phoneHref} className="text-graphite underline">
                      {COMPANY.phone}
                    </a>
                    .
                  </p>

                  {demoSubmitted ? (
                    <div className="mt-6 border border-graphite bg-limestone-alt p-6">
                      <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
                        Tryb demo · Podsumowanie zgłoszenia
                      </p>
                      <p className="mt-2 font-serif text-2xl text-graphite">
                        Dziękujemy, {clientName}.
                      </p>
                      <p className="mt-2 text-base text-graphite-muted">
                        Twoja konfiguracja ({CATEGORY_LABELS[category]}, {currentSize.label}, widełki{' '}
                        {formatCurrency(priceRange.min)} – {formatCurrency(priceRange.max)}) jest gotowa. W wersji produkcyjnej trafi bezpośrednio do pracowni — teraz zadzwoń pod{' '}
                        <a href={COMPANY.phoneHref} className="font-medium text-graphite underline">
                          {COMPANY.phone}
                        </a>
                        , aby umówić pomiar.
                      </p>
                      <button
                        type="button"
                        onClick={() => setDemoSubmitted(false)}
                        className="mt-4 cursor-pointer border border-graphite px-4 py-2 text-xs tracking-[0.12em] uppercase text-graphite"
                      >
                        Edytuj dane
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleDemoSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted">
                          Imię i nazwisko *
                        </label>
                        <input
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder="np. Jan Kowalski"
                          className="w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted">
                          Telefon kontaktowy *
                        </label>
                        <input
                          type="tel"
                          required
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          placeholder="np. 600 000 000"
                          className="w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted">
                          Miejscowość (np. Lubomierz, Gryfów Śl., Jelenia Góra)
                        </label>
                        <input
                          type="text"
                          value={clientCity}
                          onChange={(e) => setClientCity(e.target.value)}
                          placeholder="Gdzie planowana jest realizacja?"
                          className="w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted">
                          Dodatkowe uwagi
                        </label>
                        <textarea
                          rows={3}
                          value={clientNote}
                          onChange={(e) => setClientNote(e.target.value)}
                          placeholder="Np. preferowany termin montażu, kształt tablicy lub grubość blatu..."
                          className="w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="cursor-pointer border border-hairline px-6 py-4 text-xs font-medium tracking-[0.14em] uppercase text-graphite hover:border-graphite"
                        >
                          ← Wstecz
                        </button>
                        <button
                          type="submit"
                          className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                        >
                          Wyślij zapytanie (tryb demo)
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Prawa kolumna: stałe podsumowanie i widełki brutto na żywo */}
          <aside className="lg:col-span-5">
            <div className="border border-hairline bg-limestone-alt p-8 lg:sticky lg:top-24">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-bronze">
                Podsumowanie na żywo
              </p>

              <div className="mt-4 border-b border-hairline pb-6">
                <span className="block text-sm text-graphite-muted">
                  Szacowane widełki brutto
                </span>
                <p className="mt-2 font-serif text-4xl text-graphite md:text-[2.65rem]">
                  {formatCurrency(priceRange.min)} – {formatCurrency(priceRange.max)}
                </p>
              </div>

              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between gap-4 border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Kategoria</dt>
                  <dd className="text-right font-medium text-graphite">
                    {CATEGORY_LABELS[category]}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Gabaryt</dt>
                  <dd className="text-right font-medium text-graphite">{currentSize.label}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Styl</dt>
                  <dd className="text-right font-medium capitalize text-graphite">{style}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Kamień</dt>
                  <dd className="text-right font-medium text-graphite">
                    {selectedStoneName
                      ? `${selectedStoneName} (${STONE_TONE_MULTIPLIERS[tone].label.split(' ')[1]})`
                      : STONE_TONE_MULTIPLIERS[tone].label}
                  </dd>
                </div>
                <div className="border-b border-hairline pb-3">
                  <dt className="text-graphite-muted">Wybrane dodatki</dt>
                  <dd className="mt-2 space-y-1 text-graphite">
                    {selectedAddons.length === 0 ? (
                      <span className="text-graphite-muted">Brak wybranych dodatków</span>
                    ) : (
                      availableAddons
                        .filter((a) => selectedAddons.includes(a.id))
                        .map((a) => (
                          <div key={a.id} className="flex justify-between gap-2">
                            <span>· {a.label}</span>
                            <span className="shrink-0">+{formatCurrency(a.price)}</span>
                          </div>
                        ))
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 space-y-3">
                <a
                  href={COMPANY.phoneHref}
                  className="block w-full border border-graphite bg-graphite py-4 text-center text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
                >
                  Zadzwoń i potwierdź wycenę: {COMPANY.phone}
                </a>
                <p className="text-center text-xs text-graphite-muted">
                  Pasiecznik 2 · {COMPANY.hours}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
