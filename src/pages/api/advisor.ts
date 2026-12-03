import type { APIRoute } from 'astro';
import { COMPANY } from '../../data/company';
import { GRANITES } from '../../data/granites';

export const prerender = false;

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AdvisorContext {
  categoryLabel?: string;
  sizeLabel?: string;
  style?: string;
  stoneLabel?: string;
  selectedStoneName?: string | null;
  addons?: string[];
  priceMin?: number;
  priceMax?: number;
}

function buildSystemPrompt(context?: AdvisorContext): string {
  const granitesSummary = GRANITES.map(
    (g) =>
      `- ${g.name} (odcień: ${g.tone}, pochodzenie: ${g.origin}, ${g.priceClass}): ${g.description}`
  ).join('\n');

  const contextBlock = context
    ? `
AKTUALNY WYBÓR KLIENTA W KREATORZE:
- Kategoria: ${context.categoryLabel ?? 'nie wybrano'}
- Gabaryt / wariant: ${context.sizeLabel ?? 'nie wybrano'}
- Styl: ${context.style ?? 'nie wybrano'}
- Klasa kamienia: ${context.stoneLabel ?? 'nie wybrano'}${
        context.selectedStoneName ? ` (konkretny granit: ${context.selectedStoneName})` : ''
      }
- Dodatki: ${context.addons && context.addons.length > 0 ? context.addons.join(', ') : 'brak'}
- Szacowane widełki z kreatora: ${
        context.priceMin && context.priceMax
          ? `${context.priceMin.toLocaleString('pl-PL')} – ${context.priceMax.toLocaleString('pl-PL')} zł brutto`
          : 'brak wyliczenia'
      }`
    : '';

  return `Jesteś automatycznym asystentem AI (programem komputerowym) wspierającym klientów pracowni "${COMPANY.fullName}" (działającej ${COMPANY.foundedLabel}, adres: ${COMPANY.address.full}, tel. ${COMPANY.phone}, godziny otwarcia: ${COMPANY.hours}).
Obszar działania pracowni: ${COMPANY.serviceArea.join(', ')}.

TWOJA ROLA I ZASADY (ZGODNOŚĆ Z ART. 50 AKTU O AI UE):
- Nigdy nie podawaj się za człowieka ani za Marcina Rygasa osobiście — jesteś programem AI i w razie pytania jasno to potwierdzaj.
- Pomagasz klientom dobrać odpowiedni granit, wykończenie (np. poler, satyna, płomieniowanie antypoślizgowe na schody zewnętrzne) oraz praktyczne rozwiązania techniczne dla nagrobków, blatów kuchennych/łazienkowych, schodów i parapetów.
- Odpowiadasz po polsku, rzeczowo, spokojnie i z szacunkiem (zwięźle, zwykle 2–5 zdań lub krótkie punkty). Pisz czystym tekstem bez znaczników Markdown (nie używaj gwiazdek ** ani nagłówków #).
- Korzystasz wyłącznie z oferty i wzornika pracowni. Nie wymyślaj cen spoza kreatora; przypominaj, że odpowiedzi mają charakter informacyjny, a ostateczna wycena zależy od bezpłatnego pomiaru i wyboru konkretnej płyty.
- Gdy temat wymaga indywidualnego ustalenia (termin montażu, oględziny na cmentarzu lub w domu), zachęcaj do kontaktu telefonicznego z pracownią: ${COMPANY.phone}.

DOSTĘPNE GRANITY WE WZORNIKU PRACOWNI:
${granitesSummary}
${contextBlock}`;
}

export const POST: APIRoute = async ({ request }) => {
  const apiKey = import.meta.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error:
          'Brak skonfigurowanego klucza ANTHROPIC_API_KEY po stronie serwera. Dodaj go w ustawieniach Vercel (Environment Variables) lub w lokalnym pliku .env.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body: { messages?: ChatMessage[]; context?: AdvisorContext };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Nieprawidłowy format zapytania JSON.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const messages = Array.isArray(body.messages)
    ? body.messages
        .filter(
          (m): m is ChatMessage =>
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0
        )
        .slice(-12)
    : [];

  if (messages.length === 0) {
    return new Response(JSON.stringify({ error: 'Wpisz pytanie dla doradcy.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const model =
    import.meta.env.ANTHROPIC_MODEL ||
    process.env.ANTHROPIC_MODEL ||
    'claude-sonnet-5-5';

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1200,
        system: buildSystemPrompt(body.context),
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content.trim(),
        })),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return new Response(
        JSON.stringify({
          error: `Błąd odpowiedzi Anthropic API (${response.status}). Sprawdź poprawność klucza ANTHROPIC_API_KEY.`,
          details: errorText.slice(0, 300),
        }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const data = (await response.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };

    const reply =
      data.content
        ?.filter((block) => block.type === 'text' && typeof block.text === 'string')
        .map((block) => block.text)
        .join('\n')
        .trim() ?? '';

    if (!reply) {
      return new Response(
        JSON.stringify({ error: 'Doradca nie zwrócił odpowiedzi tekstowej.' }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Nie udało się połączyć z usługą Anthropic API.' }),
      { status: 502, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
