import React, { useEffect, useState } from 'react';
import type { RealizationCategory } from '../data/gallery';
import { CATEGORY_LABELS, SIZE_OPTIONS, STONE_TONE_MULTIPLIERS } from '../data/pricingConfig';
import type { AdvisorContextPayload } from './AiAdvisorPanel';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const DEFAULT_CONTEXT: AdvisorContextPayload = {
  category: 'nagrobki',
  categoryLabel: CATEGORY_LABELS.nagrobki,
  sizeLabel: SIZE_OPTIONS.nagrobki[0].label,
  style: 'klasyczny',
  stoneLabel: STONE_TONE_MULTIPLIERS.light.label,
  selectedStoneName: null,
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
    'Jaka grubość stopni jest zalecana?',
  ],
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pl-PL').replace(/\s/g, ' ') + ' zł';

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

  useEffect(() => {
    if (window.__rygasCalcContext) {
      setContext(window.__rygasCalcContext);
    }

    const onCalcUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<AdvisorContextPayload>;
      if (customEvent.detail) {
        setContext(customEvent.detail);
      }
    };

    const onOpenAdvisor = () => {
      setIsOpen(true);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('rygas:calc-updated', onCalcUpdate);
    window.addEventListener('rygas:open-advisor', onOpenAdvisor);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('rygas:calc-updated', onCalcUpdate);
      window.removeEventListener('rygas:open-advisor', onOpenAdvisor);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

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
          messages: nextMessages,
          context: {
            categoryLabel: context.categoryLabel,
            sizeLabel: context.sizeLabel,
            style: context.style,
            stoneLabel: context.stoneLabel,
            selectedStoneName: context.selectedStoneName,
            addons: context.addons,
            priceMin: context.priceMin,
            priceMax: context.priceMax,
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        setError(data.error ?? 'Nie udało się uzyskać odpowiedzi od Doradcy AI.');
        return;
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply! }]);
    } catch {
      setError('Błąd połączenia z serwerem. Spróbuj ponownie lub zadzwoń: 691 172 604.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <>
      {/* Desktop: Podwójny słupek po prawej stronie (Wycena + Doradca AI) */}
      <div className="fixed top-1/2 right-0 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 md:flex">
        <a
          href="#wycena"
          className="group flex items-center border-y border-l border-hairline bg-limestone-alt text-graphite transition-colors hover:border-graphite"
          aria-label={`Przejdź do wyceny: ${formatCurrency(context.priceMin)} – ${formatCurrency(context.priceMax)}`}
        >
          <span className="flex w-11 flex-col items-center justify-center py-4 text-[10px] font-medium tracking-[0.18em] uppercase text-bronze">
            PLN
          </span>
          <span className="max-w-0 overflow-hidden whitespace-nowrap border-l border-transparent text-left transition-all duration-300 ease-out group-hover:max-w-[220px] group-hover:border-hairline group-hover:px-4 group-hover:py-3">
            <span className="block text-[10px] tracking-[0.14em] uppercase text-graphite-muted">
              Widełki na żywo
            </span>
            <span className="font-serif text-lg text-graphite">
              {formatCurrency(context.priceMin)} – {formatCurrency(context.priceMax)}
            </span>
          </span>
        </a>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Otwórz Doradcę AI"
          aria-expanded={isOpen}
          className="group flex cursor-pointer items-center border-y border-l border-bronze bg-graphite text-limestone"
        >
          <span className="flex w-11 flex-col items-center justify-center gap-2 py-5">
            <span className="h-2 w-2 bg-bronze"></span>
            <span
              className="text-[11px] font-medium tracking-[0.2em] uppercase"
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
            >
              Doradca
            </span>
          </span>
          <span className="max-w-0 overflow-hidden whitespace-nowrap border-l border-transparent text-left transition-all duration-300 ease-out group-hover:max-w-[210px] group-hover:border-bronze/40 group-hover:px-5 group-hover:py-4">
            <span className="block text-[10px] tracking-[0.16em] uppercase text-bronze">
              Asystent AI
            </span>
            <span className="font-serif text-xl text-limestone">Zadaj pytanie →</span>
          </span>
        </button>
      </div>

      {/* Mobile: dyskretny uchwyt nad dolnym paskiem */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Otwórz Doradcę AI"
        className="fixed right-4 bottom-20 z-40 flex cursor-pointer items-center gap-2 border border-bronze bg-graphite px-4 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-limestone md:hidden"
      >
        <span className="h-2 w-2 bg-bronze"></span>
        <span>Doradca AI</span>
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
        role="dialog"
        aria-modal="true"
        aria-label="Doradca AI Kamieniarstwo Marcin Rygas"
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col justify-between border-l border-graphite bg-limestone transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between border-b border-hairline px-6 py-5">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-bronze">
              Doradca AI · Kamieniarstwo Rygas
            </p>
            <h3 className="mt-1 font-serif text-3xl text-graphite">Konsultacja online</h3>
            <p className="mt-1 text-xs text-graphite-muted">
              {context.categoryLabel} · {context.sizeLabel}
              {context.selectedStoneName ? ` · ${context.selectedStoneName}` : ''} (
              {formatCurrency(context.priceMin)} – {formatCurrency(context.priceMax)})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Zamknij Doradcę AI"
            className="min-h-[40px] min-w-[40px] cursor-pointer border border-hairline px-3 py-1.5 text-lg leading-none text-graphite transition-colors hover:border-graphite hover:bg-graphite hover:text-limestone"
          >
            ×
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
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
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`border-l-2 py-2 pl-4 ${
                  msg.role === 'user'
                    ? 'border-hairline text-graphite-muted'
                    : 'border-bronze bg-limestone-alt p-4 text-graphite'
                }`}
              >
                <p className="mb-1 text-[11px] font-medium tracking-[0.14em] uppercase text-bronze">
                  {msg.role === 'user' ? 'Twoje pytanie' : 'Doradca pracowni Rygas'}
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed">{msg.content}</p>
              </div>
            ))}
            {isLoading && (
              <div className="border-l-2 border-hairline py-2 pl-4 text-sm text-graphite-muted">
                Doradca analizuje konfigurację i przygotowuje odpowiedź…
              </div>
            )}
          </div>

          {error && (
            <div role="alert" className="border-l-2 border-bronze bg-limestone-alt p-4 text-sm text-graphite">
              {error}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-hairline bg-limestone p-5">
          <label htmlFor="drawer-ai-input" className="sr-only">
            Zadaj pytanie Doradcy AI
          </label>
          <div className="flex gap-2">
            <input
              id="drawer-ai-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Wpisz pytanie o kamień lub montaż..."
              className="flex-1 border border-hairline bg-limestone px-4 py-3 text-sm text-graphite focus:border-graphite focus:outline-none disabled:opacity-60"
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
      </aside>
    </>
  );
}
