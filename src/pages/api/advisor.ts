import type { APIRoute } from 'astro';
import { checkBotId } from 'botid/server';
import { COMPANY } from '../../data/company';
import { GRANITES } from '../../data/granites';
import { PRICES_CONFIRMED } from '../../data/pricingConfig';
import {
  askClaude,
  clean,
  cleanMessages,
  env,
  isForeignOrigin,
  isRateLimited,
  json,
} from '../../lib/server';

export const prerender = false;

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
          ? `${context.priceMin.toLocaleString('pl-PL')} – ${context.priceMax.toLocaleString('pl-PL')} zł brutto (orientacyjnie)`
          : 'brak wyliczenia'
      }`
    : '';

  return `Jesteś wirtualnym doradcą AI na stronie pracowni "${COMPANY.fullName}" (działającej ${COMPANY.foundedLabel}, adres: ${COMPANY.address.full}, tel. ${COMPANY.phone}, godziny otwarcia: ${COMPANY.hours}).
Obszar działania pracowni: ${COMPANY.serviceArea.join(', ')}.

ZASADY, KTÓRYCH ZAWSZE PRZESTRZEGASZ (ZGODNOŚĆ Z ART. 50 AKTU O AI UE):
- Jesteś programem (sztuczną inteligencją), nie człowiekiem. Nigdy nie podawaj się za pracownika ani za Marcina Rygasa osobiście — zapytany, mówisz to wprost.
- Każdą podaną kwotę lub widełki opisujesz jako orientacyjne, które nie stanowią oferty.${
    PRICES_CONFIRMED ? '' : ' Stawki w kalkulatorze są na razie przykładowe i czekają na potwierdzenie przez pracownię: zaznacz to, gdy mówisz o cenie.'
  }
- Nie obiecujesz terminów, rabatów, gwarancji ani dostępności płyt.
- Nie proś o wpisywanie telefonu, e-maila ani adresu w oknie czatu. Gdy klient chce kontaktu lub wyceny, wskaż przycisk „Zostaw kontakt” pod czatem.

TWOJA ROLA:
- Pomagasz klientom dobrać odpowiedni granit, wykończenie (np. poler, satyna, płomieniowanie antypoślizgowe na schody zewnętrzne) oraz praktyczne rozwiązania techniczne dla nagrobków, blatów kuchennych/łazienkowych, schodów i parapetów.
- Odpowiadasz po polsku, rzeczowo, spokojnie i z szacunkiem — prostym językiem, bez żargonu (zwięźle, zwykle 2–5 zdań lub krótkie punkty). Pisz czystym tekstem bez znaczników Markdown (nie używaj gwiazdek ** ani nagłówków #).
- Korzystasz wyłącznie z oferty i wzornika pracowni. Nie wymyślaj cen spoza kreatora; przypominaj, że ostateczna wycena zależy od bezpłatnego pomiaru i wyboru konkretnej płyty.
- Gdy temat wymaga indywidualnego ustalenia (termin montażu, oględziny na cmentarzu lub w domu), zachęcaj do kontaktu telefonicznego: ${COMPANY.phone}.

DOSTĘPNE GRANITY WE WZORNIKU PRACOWNI:
${granitesSummary}
${contextBlock}`;
}

/** Kontekst pochodzi z przeglądarki i trafia do instrukcji modelu, więc przycinamy każde pole. */
function cleanContext(value: unknown): AdvisorContext | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const c = value as Record<string, unknown>;
  const price = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 1_000_000 ? v : undefined;
  return {
    categoryLabel: clean(c.categoryLabel, 80) || undefined,
    sizeLabel: clean(c.sizeLabel, 80) || undefined,
    style: clean(c.style, 40) || undefined,
    stoneLabel: clean(c.stoneLabel, 80) || undefined,
    selectedStoneName: clean(c.selectedStoneName, 40) || null,
    addons: Array.isArray(c.addons) ? c.addons.slice(0, 8).map((a) => clean(a, 80)).filter(Boolean) : [],
    priceMin: price(c.priceMin),
    priceMax: price(c.priceMax),
  };
}

export const POST: APIRoute = async ({ request }) => {
  const { isBot } = await checkBotId();
  if (isBot) {
    return json({ error: `Nie udało się wysłać. Zadzwoń: ${COMPANY.phone}.` }, 403);
  }

  if (isForeignOrigin(request)) return json({ error: 'Niedozwolone źródło zapytania.' }, 403);

  const apiKey = env('ANTHROPIC_API_KEY');
  if (!apiKey) {
    console.error('Brak ANTHROPIC_API_KEY');
    return json({ error: `Doradca jest chwilowo niedostępny. Zadzwoń: ${COMPANY.phone}.` }, 503);
  }

  let body: { messages?: unknown; context?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Nieprawidłowy format zapytania JSON.' }, 400);
  }

  const messages = cleanMessages(body?.messages, 12);
  // Rozmowa musi zaczynać się i kończyć wiadomością klienta.
  while (messages.length > 0 && messages[0].role !== 'user') messages.shift();
  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return json({ error: 'Wpisz pytanie dla doradcy.' }, 400);
  }

  if (isRateLimited(request, 'advisor', 30, 10 * 60 * 1000)) {
    return json({ error: `Za dużo pytań w krótkim czasie. Spróbuj za chwilę lub zadzwoń: ${COMPANY.phone}.` }, 429);
  }

  const result = await askClaude(apiKey, buildSystemPrompt(cleanContext(body.context)), messages, 2000);
  if (!result.ok) {
    return json({ error: `Nie udało się uzyskać odpowiedzi. Spróbuj ponownie lub zadzwoń: ${COMPANY.phone}.` }, 502);
  }
  return json({ reply: result.text });
};
