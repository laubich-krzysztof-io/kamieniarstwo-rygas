import React, { useEffect, useMemo, useRef, useState } from 'react';
import { COMPANY } from '../data/company';
import type { RealizationCategory } from '../data/gallery';
import { GRANITES } from '../data/granites';
import { CATEGORY_LABELS, PRICE_DISCLAIMER, SIZE_OPTIONS, STONE_TONE_MULTIPLIERS } from '../data/pricingConfig';
import type { AdvisorContextPayload } from './AiAdvisorPanel';
import LeadForm from './LeadForm';
import { useLeadFollowUp } from './useLeadFollowUp';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const DEFAULT_CONTEXT: AdvisorContextPayload = {
  touched: false,
  category: 'nagrobki',
  categoryLabel: CATEGORY_LABELS.nagrobki,
  sizeId: SIZE_OPTIONS.nagrobki[0].id,
  sizeLabel: SIZE_OPTIONS.nagrobki[0].label,
  style: 'klasyczny',
  tone: 'light',
  stoneLabel: STONE_TONE_MULTIPLIERS.light.label,
  stoneId: 'strzegom',
  selectedStoneName: 'Strzegom',
  addonIds: ['pomiar-montaz'],
  addons: ['Pomiar na miejscu i profesjonalny montaż'],
  priceMin: 5000,
  priceMax: 6100,
};

const QUICK_PROMPTS: Record<RealizationCategory, string[]> = {
  nagrobki: [
    'Jaki granit najlepiej znosi mróz?',
    'Czym różni się Szwed od Nero Zimbabwe?',
    'Czy przy tym wyborze warto dobrać montaż?',
  ],
  blaty: [
    'Poler czy satyna na blat kuchenny?',
    'Czy granit nadaje się pod zlew podwieszany?',
    'Jak dbać o jasny blat Kashmir White?',
  ],
  schody: [
    'Dlaczego schody zewnętrzne się płomieniuje?',
    'Czy Strzegom sprawdzi się na zewnątrz?',
    'Jaki kamień na schody zewnętrzne?',
  ],
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pl-PL').replace(/\s/g, ' ') + ' zł';

const renderInlineBold = (text: string) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-semibold text-graphite">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );

declare global {
  interface Window {
    __rygasCalcContext?: AdvisorContextPayload;
  }
}

export default function FloatingAdvisorWidget() {
  const [context, setContext] = useState<AdvisorContextPayload>(DEFAULT_CONTEXT);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showLead, setShowLead] = useState(false);
  const { rememberLead, resetLeadCount } = useLeadFollowUp(messages);
  const panelRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const desktopDockRef = useRef<HTMLDivElement>(null);
  const mobileDockRef = useRef<HTMLButtonElement>(null);
  const [pricePulse, setPricePulse] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const prevPriceRef = useRef<string>(`${DEFAULT_CONTEXT.priceMin}-${DEFAULT_CONTEXT.priceMax}`);
  const pulseTimerRef = useRef<number | null>(null);

  const activeGranite = useMemo(() => {
    if (!context.selectedStoneName) return GRANITES[0];
    return (
      GRANITES.find(
        (g) => g.name.toLowerCase() === context.selectedStoneName?.toLowerCase()
      ) ?? GRANITES[0]
    );
  }, [context.selectedStoneName]);

  const sendQuestion = async (
    questionText: string,
    overrideContext?: AdvisorContextPayload
  ) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    const activeCtx = overrideContext ?? context;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setIsLoading(true);
    if (!isOpen) setIsOpen(true);

    try {
      const response = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(-12),
          ...(activeCtx.touched
            ? {
                context: {
                  category: activeCtx.category,
                  sizeId: activeCtx.sizeId,
                  style: activeCtx.style,
                  tone: activeCtx.tone,
                  stoneId: activeCtx.stoneId,
                  addonIds: activeCtx.addonIds,
                },
              }
            : {}),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setError(data.error ?? `Nie udało się uzyskać odpowiedzi od Doradcy AI. Zadzwoń: ${COMPANY.phone}.`);
        return;
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply! }]);
    } catch {
      setError(`Błąd połączenia z serwerem. Spróbuj ponownie lub zadzwoń: ${COMPANY.phone}.`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (window.__rygasCalcContext) {
      setContext(window.__rygasCalcContext);
      prevPriceRef.current = `${window.__rygasCalcContext.priceMin}-${window.__rygasCalcContext.priceMax}`;
    }

    const onCalcUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<AdvisorContextPayload>;
      if (customEvent.detail) {
        const nextKey = `${customEvent.detail.priceMin}-${customEvent.detail.priceMax}`;
        if (nextKey !== prevPriceRef.current) {
          prevPriceRef.current = nextKey;
          setPricePulse(true);
          if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
          pulseTimerRef.current = window.setTimeout(() => setPricePulse(false), 2800);
        }
        setContext(customEvent.detail);
      }
    };

    const onOpenAdvisor = () => {
      setIsOpen(true);
    };

    const onAskAboutStone = (event: Event) => {
      const customEvent = event as CustomEvent<{ stoneName?: string; finish?: string }>;
      const stoneName = customEvent.detail?.stoneName;
      const finish = customEvent.detail?.finish;
      setIsOpen(true);
      if (stoneName) {
        const matchedGranite = GRANITES.find(
          (g) => g.name.toLowerCase() === stoneName.toLowerCase()
        );
        const updatedCtx: AdvisorContextPayload = {
          ...context,
          touched: true,
          stoneId: matchedGranite?.id ?? context.stoneId,
          selectedStoneName: stoneName,
        };
        setContext(updatedCtx);
        const finishNote = finish ? ` w wykończeniu „${finish}”` : '';
        void sendQuestion(
          `Opowiedz krótko o właściwościach granitu ${stoneName}${finishNote} i do jakich realizacji w naszym regionie sprawdza się najlepiej.`,
          updatedCtx
        );
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('rygas:calc-updated', onCalcUpdate);
    window.addEventListener('rygas:open-advisor', onOpenAdvisor);
    window.addEventListener('rygas:ask-about-stone', onAskAboutStone);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('rygas:calc-updated', onCalcUpdate);
      window.removeEventListener('rygas:open-advisor', onOpenAdvisor);
      window.removeEventListener('rygas:ask-about-stone', onAskAboutStone);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [context, messages, isLoading, isOpen]);

  // Po otwarciu fokus wchodzi do okna czatu, a reszta strony (w tym doki) jest nieaktywna (inert).
  // Po zamknięciu zdejmujemy inert i oddajemy fokus na przycisk, który otworzył okno.
  useEffect(() => {
    if (!isOpen) return;
    const panel = panelRef.current;
    if (!panel) return;
    // Fokus zapamiętujemy PRZED ustawieniem inert, bo inert zdejmuje fokus z przycisku.
    const opener = document.activeElement as HTMLElement | null;
    const island = panel.closest('astro-island') ?? panel;
    const toInert = [
      ...Array.from(document.body.children).filter((el) => el !== island && !el.contains(island)),
      desktopDockRef.current,
      mobileDockRef.current,
    ].filter((el): el is Element => el !== null && !el.hasAttribute('inert'));
    toInert.forEach((el) => el.setAttribute('inert', ''));
    inputRef.current?.focus();
    return () => {
      // Najpierw zdejmujemy inert, potem oddajemy fokus (elementu z inert nie da się zaznaczyć).
      toInert.forEach((el) => el.removeAttribute('inert'));
      if (opener?.isConnected) opener.focus();
    };
  }, [isOpen]);

  // Tab nie wychodzi poza okno czatu, dopóki jest otwarte.
  useEffect(() => {
    if (!isOpen) return;
    const onTab = (event: KeyboardEvent) => {
      const panel = panelRef.current;
      if (event.key !== 'Tab' || !panel) return;
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled])'
        )
      ).filter((el) => el.getClientRects().length > 0);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onTab);
    return () => window.removeEventListener('keydown', onTab);
  }, [isOpen]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const isDesktopExpanded = !isScrolled || isHovered || pricePulse;

  return (
    <>
      {/* Desktop: Kompaktowy dok Doradcy AI — po scrollowaniu zwija się do dyskretnej kostki kamiennej 48×48px, rozwijanej przy najechaniu */}
      <div
        ref={desktopDockRef}
        className="fixed right-5 bottom-5 z-40 hidden items-center md:flex"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          className={`flex h-12 items-center border bg-limestone/95 shadow-lg backdrop-blur-xs transition-all duration-300 ease-out ${
            pricePulse ? 'border-sage ring-2 ring-sage/25' : 'border-hairline'
          }`}
        >
          {/* Rozwijana część z ceną i etykietą — ukryta po scrollowaniu, aby nie zasłaniać treści */}
          <div
            className={`flex items-center overflow-hidden transition-all duration-300 ease-out ${
              isDesktopExpanded ? 'max-w-[340px] opacity-100' : 'max-w-0 opacity-0'
            }`}
          >
            <a
              href="#wycena"
              className="flex h-12 shrink-0 items-center gap-2.5 border-r border-hairline px-3 text-graphite transition-colors hover:bg-limestone-alt"
              aria-label={`Przejdź do wyceny: ${formatCurrency(context.priceMin)} – ${formatCurrency(context.priceMax)}`}
              tabIndex={isDesktopExpanded ? 0 : -1}
            >
              <span
                className="h-4 w-4 shrink-0 border border-hairline"
                style={{ background: activeGranite.textureStyle }}
                title={activeGranite.name}
              />
              <span className="whitespace-nowrap text-left leading-none">
                <span className="block text-[9px] tracking-[0.14em] uppercase text-graphite-muted">
                  {activeGranite.name}
                </span>
                <span className="mt-0.5 block tabular-nums font-serif text-sm font-medium text-graphite">
                  {formatCurrency(context.priceMin)} – {formatCurrency(context.priceMax)}
                </span>
              </span>
            </a>

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              tabIndex={isDesktopExpanded ? 0 : -1}
              className="flex h-12 shrink-0 cursor-pointer items-center bg-sage px-3.5 text-left text-limestone transition-colors hover:bg-sage-dark"
            >
              <span className="whitespace-nowrap leading-none">
                <span className="block text-[9px] font-semibold tracking-[0.16em] uppercase text-limestone/80">
                  Asystent AI
                </span>
                <span className="mt-0.5 block font-serif text-base leading-none text-limestone">
                  Zapytaj Doradcę
                </span>
              </span>
            </button>
          </div>

          {/* Stały, kompaktowy przycisk ikonowy 48×48px (widoczny zawsze, także po zwinięciu) */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Otwórz okno rozmowy z programem Doradca AI"
            aria-expanded={isOpen}
            className={`relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center bg-sage text-limestone transition-colors hover:bg-sage-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-graphite focus-visible:ring-offset-2 ${
              isDesktopExpanded ? 'border-l border-limestone/20' : ''
            }`}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-2.9-.38-4.13-1.05L3 21l1.55-5.13A8.5 8.5 0 1 1 21 12Z" />
              <path d="M9.5 11.5h.01M12 11.5h.01M14.5 11.5h.01" strokeLinecap="round" strokeWidth="2" />
            </svg>
            <span
              className="absolute right-1 bottom-1 border border-limestone/35 bg-sage-dark/90 px-1 py-px text-[8px] font-semibold leading-none tracking-[0.08em] uppercase text-limestone"
              aria-hidden="true"
            >
              AI
            </span>
            {!isScrolled && (
              <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage-dark opacity-60"></span>
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-limestone bg-sage"></span>
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile: zawsze kompaktowa kostka 44×44px nad dolnym paskiem, aby nie zasłaniać tekstu w Hero ani przy scrollu */}
      <button
        ref={mobileDockRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Otwórz okno rozmowy z programem Doradca AI"
        aria-expanded={isOpen}
        className="fixed right-3.5 bottom-[68px] z-40 flex h-11 w-11 cursor-pointer items-center justify-center border border-sage-dark/40 bg-sage text-limestone shadow-lg transition-transform active:scale-95 md:hidden"
      >
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-2.9-.38-4.13-1.05L3 21l1.55-5.13A8.5 8.5 0 1 1 21 12Z" />
        </svg>
        <span
          className="absolute right-0.5 bottom-0.5 border border-limestone/35 bg-sage-dark/90 px-1 py-px text-[7px] font-semibold leading-none tracking-[0.06em] uppercase"
          aria-hidden="true"
        >
          AI
        </span>
      </button>

      {/* Tło przy otwartym panelu */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-graphite/45 backdrop-blur-xs"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Wysuwany panel boczny (Drawer) z Doradcą AI */}
      <aside
        ref={panelRef}
        role="dialog"
        inert={!isOpen}
        aria-modal="true"
        aria-label="Doradca AI Kamieniarstwo Marcin Rygas"
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col justify-between border-l border-graphite bg-limestone transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'
        }`}
      >
        <div className="border-b border-hairline px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className="mt-1 h-11 w-11 shrink-0 border border-hairline"
                style={{ background: activeGranite.textureStyle }}
                title={`Wybrany kamień: ${activeGranite.name}`}
              />
              <div>
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-sage">
                  <span className="border border-sage/40 bg-sage/10 px-1.5 py-0.5 text-[10px] text-sage">
                    System AI
                  </span>
                  <span>Pracownia Rygas</span>
                </p>
                <h3 className="mt-1 font-serif text-2xl text-graphite md:text-3xl">
                  Wirtualny Doradca AI
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Zamknij Doradcę AI"
              className="min-h-[44px] min-w-[44px] cursor-pointer border border-hairline px-3 py-1.5 text-lg leading-none text-graphite transition-colors hover:border-graphite hover:bg-graphite hover:text-limestone"
            >
              ×
            </button>
          </div>

          {/* Pasek kontekstu aktywnego w szufladzie */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-3 text-[11px] text-graphite-muted">
            <span className="border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite">
              {context.categoryLabel}
            </span>
            <span className="border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite">
              {activeGranite.name}
            </span>
            <a
              href="#wycena"
              onClick={() => setIsOpen(false)}
              className="tabular-nums border border-hairline bg-limestone-alt px-2.5 py-1 text-graphite hover:border-graphite"
            >
              {formatCurrency(context.priceMin)} – {formatCurrency(context.priceMax)}
            </a>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Obowiązkowa informacja o przejrzystości AI (Rozporządzenie UE 2024/1689 — Akt o AI, art. 50 ust. 1 i 5) */}
          <div
            id="ai-eu-disclosure"
            role="note"
            aria-label="Informacja prawna o systemie sztucznej inteligencji"
            className="border border-sage/35 bg-limestone-alt p-4 text-xs leading-relaxed text-graphite"
          >
            <p className="font-semibold tracking-[0.06em] uppercase text-sage">
              Informacja (Akt o AI UE, art. 50): Odpowiada program AI
            </p>
            <p className="mt-1.5 text-graphite-muted">
              Rozmawiasz z automatycznym systemem sztucznej inteligencji (AI), a nie z pracownikiem
              pracowni. Odpowiedzi generowane są automatycznie, mają charakter wyłącznie poglądowy
              i nie stanowią oferty handlowej (art. 66 § 1 KC).
            </p>
            <p className="mt-1.5 text-[11px] text-graphite-muted">
              Nie wpisuj w czacie danych osobowych (imienia, nazwiska, adresu, numeru PESEL).
              Wiążący pomiar i wycenę uzyskasz telefonicznie:{' '}
              <a href={COMPANY.phoneHref} className="font-medium text-graphite underline">
                {COMPANY.phone}
              </a>
              .{' '}
              <a href="/polityka-prywatnosci" target="_blank" className="underline">
                Polityka prywatności
              </a>
            </p>
          </div>

          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <p className="text-[11px] tracking-[0.16em] uppercase text-graphite-muted">
                Szybkie pytania
              </p>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setError(null);
                    resetLeadCount();
                  }}
                  className="cursor-pointer text-xs tracking-[0.12em] uppercase text-graphite-muted underline hover:text-graphite"
                >
                  Wyczyść
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS[context.category].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void sendQuestion(prompt)}
                  className="cursor-pointer border border-hairline bg-limestone-alt px-3.5 py-2 text-left text-xs text-graphite transition-colors hover:border-graphite disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {messages.length === 0 && !isLoading && (
            <div className="border-l-2 border-bronze bg-limestone-alt p-4 text-sm leading-relaxed text-graphite-muted">
              Zapytaj o dobór granitu z naszego wzornika, odporność na mróz, wykończenie (poler, satyna, płomieniowanie) lub szczegóły montażu.
            </div>
          )}

          <div aria-live="polite" className="space-y-4">
            {messages.map((msg, index) => {
              const isLastAssistant =
                msg.role === 'assistant' && index === messages.length - 1 && !isLoading;
              return (
                <div key={index}>
                  <div
                    className={`border-l-2 py-2 pl-4 ${
                      msg.role === 'user'
                        ? 'border-hairline text-graphite-muted'
                        : 'border-bronze bg-limestone-alt p-4 text-graphite'
                    }`}
                  >
                    <p className="mb-1 text-[11px] font-medium tracking-[0.14em] uppercase text-sage">
                      {msg.role === 'user'
                        ? 'Twoje pytanie'
                        : 'Program AI · Odpowiedź automatyczna'}
                    </p>
                    <p className="whitespace-pre-line text-sm leading-relaxed">
                      {renderInlineBold(msg.content)}
                    </p>
                  </div>

                  {isLastAssistant && (
                    <div className="mt-2.5 flex flex-wrap gap-4 pl-4 text-[11px] tracking-[0.12em] uppercase">
                      <a
                        href="#wycena"
                        onClick={() => setIsOpen(false)}
                        className="text-graphite underline hover:text-bronze"
                      >
                        Dopasuj w wycenie →
                      </a>
                      <a
                        href={COMPANY.phoneHref}
                        className="tabular-nums text-bronze underline hover:text-graphite"
                      >
                        Zadzwoń: {COMPANY.phone}
                      </a>
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="border-l-2 border-bronze/50 bg-limestone-alt p-4">
                <p className="mb-2.5 text-[11px] font-medium tracking-[0.14em] uppercase text-bronze">
                  Doradca analizuje zapytanie…
                </p>
                <div className="space-y-2">
                  <div className="h-2.5 w-4/5 animate-pulse bg-hairline"></div>
                  <div className="h-2.5 w-full animate-pulse bg-hairline"></div>
                  <div className="h-2.5 w-2/3 animate-pulse bg-hairline"></div>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div role="alert" className="border-l-2 border-bronze bg-limestone-alt p-4 text-sm text-graphite">
              {error}
            </div>
          )}

          <div className="border-t border-hairline pt-4">
            <button
              type="button"
              aria-expanded={showLead}
              onClick={() => setShowLead((prev) => !prev)}
              className="w-full cursor-pointer border border-graphite px-4 py-3 text-xs font-medium tracking-[0.14em] uppercase text-graphite transition-colors hover:bg-graphite hover:text-limestone"
            >
              {showLead ? 'Ukryj formularz' : 'Zostaw kontakt →'}
            </button>
            <div className={showLead ? 'mt-4' : 'hidden'}>
              <LeadForm
                idPrefix="advisor-lead"
                messages={messages}
                configuration={`${context.categoryLabel}, ${context.sizeLabel}, ${context.selectedStoneName ?? context.stoneLabel}, ${formatCurrency(context.priceMin)} – ${formatCurrency(context.priceMax)}`}
                onSent={rememberLead}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-hairline bg-limestone p-5">
          <form onSubmit={handleSubmit}>
            <label htmlFor="drawer-ai-input" className="sr-only">
              Zadaj pytanie Doradcy AI
            </label>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                id="drawer-ai-input"
                type="text"
                maxLength={1000}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-describedby="ai-eu-disclosure"
                placeholder="Zadaj pytanie programowi AI (bez danych osobowych)..."
                className="flex-1 border border-hairline bg-limestone px-4 py-3 text-sm text-graphite focus:border-graphite focus:outline-none"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="cursor-pointer border border-graphite bg-graphite px-5 py-3 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? '…' : 'Zapytaj'}
              </button>
            </div>
          </form>

          <p className="mt-2 text-[11px] leading-snug text-graphite-muted">{PRICE_DISCLAIMER}</p>

          <div className="mt-3 flex items-center justify-between text-[11px] text-graphite-muted">
            <a
              href="#wycena"
              onClick={() => setIsOpen(false)}
              className="tracking-[0.1em] uppercase hover:text-graphite"
            >
              Przejdź do wyceny ↑
            </a>
            <a
              href={COMPANY.phoneHref}
              className="tabular-nums font-medium tracking-[0.08em] text-graphite hover:text-bronze"
            >
              Tel. {COMPANY.phone}
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
