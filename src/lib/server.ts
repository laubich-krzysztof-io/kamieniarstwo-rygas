/** Wspólne narzędzia endpointów serwerowych (/api/*). */

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

export const env = (name: string): string | undefined =>
  (import.meta.env as Record<string, string | undefined>)[name] || process.env[name] || undefined;

/** Przycina tekst od klienta; w polach jednoliniowych usuwa też znaki nowej linii. */
export const clean = (value: unknown, max: number, multiline = false): string => {
  if (typeof value !== 'string') return '';
  const text = multiline ? value : value.replace(/[\r\n\t]+/g, ' ');
  return text.trim().slice(0, max);
};

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const cleanMessages = (value: unknown, limit: number): ChatMessage[] =>
  (Array.isArray(value) ? value : [])
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .slice(-limit)
    .map((m) => ({
      role: m.role,
      content: clean(m.content, m.role === 'user' ? 1000 : 4000, true),
    }));

/** Odrzuca wywołania z obcych stron (przeglądarka zawsze wysyła Origin przy POST). */
export const isForeignOrigin = (request: Request): boolean => {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host !== (host ?? new URL(request.url).host);
  } catch {
    return true;
  }
};

/**
 * Prosty limit zapytań w pamięci jednej instancji. Hamuje przypadkowe nadużycia,
 * ale nie zastępuje limitu wydatków ustawionego w konsoli Anthropic.
 */
const hits = new Map<string, number[]>();

export const isRateLimited = (request: Request, scope: string, max: number, windowMs: number) => {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const key = `${scope}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return false;
};

export const DEFAULT_MODEL = 'claude-haiku-5-5';

export async function askClaude(
  apiKey: string,
  system: string,
  messages: ChatMessage[],
  maxTokens: number
): Promise<{ ok: true; text: string } | { ok: false; status: number }> {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: env('ANTHROPIC_MODEL') ?? DEFAULT_MODEL,
        max_tokens: maxTokens,
        output_config: { effort: 'low' },
        system,
        messages,
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) {
      console.error('Anthropic API status', response.status);
      return { ok: false, status: response.status };
    }
    const data = (await response.json()) as {
      stop_reason?: string;
      content?: Array<{ type: string; text?: string }>;
    };
    if (data.stop_reason === 'refusal') return { ok: false, status: 422 };
    if (data.stop_reason === 'max_tokens') console.warn('Odpowiedź Claude ucięta (max_tokens)');
    const text =
      data.content
        ?.filter((block) => block.type === 'text' && typeof block.text === 'string')
        .map((block) => block.text)
        .join('\n')
        .trim() ?? '';
    return text ? { ok: true, text } : { ok: false, status: 502 };
  } catch {
    return { ok: false, status: 504 };
  }
}
