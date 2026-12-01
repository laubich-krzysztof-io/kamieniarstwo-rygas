import React, { useState } from 'react';
import type { RealizationCategory } from '../data/gallery';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AdvisorContextPayload {
  category: RealizationCategory;
  categoryLabel: string;
  sizeLabel: string;
  style: string;
  stoneLabel: string;
  selectedStoneName: string | null;
  addons: string[];
  priceMin: number;
  priceMax: number;
}

const QUICK_PROMPTS: Record<RealizationCategory, string[]> = {
  nagrobki: [
    'Jaki granit najlepiej znosi mróz i wilgoć?',
    'Czym różni się Szwed od Nero Zimbabwe?',
    'Czy przy tym wyborze warto dobrać demontaż i montaż?',
  ],
  blaty: [
    'Poler czy satyna na blat kuchenny?',
    'Czy granit nadaje się pod zlew podwieszany?',
    'Jak dbać o jasny blat Kashmir White?',
  ],
  schody: [
    'Dlaczego schody zewnętrzne się płomieniuje?',
    'Czy granit Strzegom sprawdzi się na schody wejściowe?',
    'Jaka grubość stopni jest zalecana na zewnątrz?',
  ],
};

export default function AiAdvisorPanel({ context }: { context: AdvisorContextPayload }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div
      data-ai-advisor-slot="poziom-2"
      className="border border-graphite bg-limestone"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-hairline p-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-bronze">
            Konsultacja online · Doradca AI
          </p>
          <h4 className="mt-1 font-serif text-2xl text-graphite">
            Zapytaj o dobór granitu, wykończenie i detale
          </h4>
          <p className="mt-1 text-sm text-graphite-muted">
            Doradca zna Twoją bieżącą konfigurację ({context.categoryLabel}, {context.sizeLabel}) i podpowie w sprawach technicznych.
          </p>
        </div>

        <button
          type="button"
          id="ai-advisor-trigger"
          onClick={() => setIsOpen((prev) => !prev)}
          className="shrink-0 cursor-pointer border border-graphite bg-graphite px-5 py-3 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze"
        >
          {isOpen ? 'Zwiń doradcę' : 'Otwórz Doradcę AI →'}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-5 p-6">
          {/* Szybkie pytania dopasowane do kategorii */}
          <div>
            <p className="mb-2.5 text-[11px] tracking-[0.16em] uppercase text-graphite-muted">
              Przykładowe pytania
            </p>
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

          {/* Historia rozmowy */}
          {messages.length > 0 && (
            <div className="max-h-80 space-y-3 overflow-y-auto border-t border-hairline pt-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`border p-4 ${
                    msg.role === 'user'
                      ? 'border-hairline bg-limestone-alt'
                      : 'border-bronze/50 bg-limestone'
                  }`}
                >
                  <p className="mb-1 text-[11px] font-medium tracking-[0.14em] uppercase text-bronze">
                    {msg.role === 'user' ? 'Twoje pytanie' : 'Doradca pracowni Rygas'}
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-graphite">
                    {msg.content}
                  </p>
                </div>
              ))}
              {isLoading && (
                <div className="border border-hairline bg-limestone p-4 text-sm text-graphite-muted">
                  Doradca analizuje konfigurację i przygotowuje odpowiedź…
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="border border-bronze bg-limestone-alt p-4 text-sm text-graphite">
              {error}
            </div>
          )}

          {/* Pole wpisywania pytania */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Zadaj pytanie o kamień, wymiary, montaż lub pielęgnację..."
              className="flex-1 border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="cursor-pointer border border-graphite bg-graphite px-6 py-3 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Wysyłanie…' : 'Zapytaj →'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
