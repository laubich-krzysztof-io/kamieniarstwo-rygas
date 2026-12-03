import React, { useEffect, useRef, useState } from 'react';
import { COMPANY } from '../data/company';

export interface LeadContact {
  name: string;
  phone: string;
  email: string;
  city: string;
  note: string;
}

interface Props {
  /** Prefiks identyfikatorów pól, unikalny na stronie. */
  idPrefix: string;
  /** Opis wyboru w kalkulatorze dołączany do e-maila. */
  configuration?: string;
  messages?: { role: 'user' | 'assistant'; content: string }[];
  onSent?: (contact: LeadContact) => void;
}

const EMPTY: LeadContact = { name: '', phone: '', email: '', city: '', note: '' };

const FIELD =
  'w-full border border-hairline bg-limestone px-4 py-3 text-base text-graphite focus:border-graphite focus:outline-none';
const LABEL = 'mb-1.5 block text-xs tracking-[0.14em] uppercase text-graphite-muted';

export default function LeadForm({ idPrefix, configuration, messages, onSent }: Props) {
  const [contact, setContact] = useState<LeadContact>(EMPTY);
  const [accepted, setAccepted] = useState(false);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === 'sent') statusRef.current?.focus();
  }, [status]);

  const set =
    (key: keyof LeadContact) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setContact((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError(null);
    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...contact, website, configuration, messages, privacyAccepted: accepted }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error ?? `Nie udało się wysłać zgłoszenia. Zadzwoń: ${COMPANY.phone}.`);
        setStatus('idle');
        return;
      }
      setStatus('sent');
      onSent?.(contact);
    } catch {
      setError(`Błąd połączenia. Spróbuj ponownie lub zadzwoń: ${COMPANY.phone}.`);
      setStatus('idle');
    }
  };

  if (status === 'sent') {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="border-l-2 border-bronze bg-limestone-alt p-5">
        <p className="font-serif text-2xl text-graphite">Dziękujemy, zgłoszenie wysłane.</p>
        <p className="mt-2 text-sm text-graphite-muted">
          Pracownia skontaktuje się z Tobą. W pilnej sprawie zadzwoń:{' '}
          <a href={COMPANY.phoneHref} className="text-graphite underline">{COMPANY.phone}</a>.
        </p>
      </div>
    );
  }

  const fields: { key: Exclude<keyof LeadContact, 'note'>; label: string; type: string; auto: string; required?: boolean; max: number }[] = [
    { key: 'name', label: 'Imię i nazwisko *', type: 'text', auto: 'name', required: true, max: 80 },
    { key: 'phone', label: 'Telefon *', type: 'tel', auto: 'tel', required: true, max: 30 },
    { key: 'email', label: 'E-mail', type: 'email', auto: 'email', max: 120 },
    { key: 'city', label: 'Miejscowość', type: 'text', auto: 'address-level2', max: 80 },
  ];

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className="sm:col-span-1">
          <label htmlFor={`${idPrefix}-${f.key}`} className={LABEL}>{f.label}</label>
          <input
            id={`${idPrefix}-${f.key}`}
            type={f.type}
            autoComplete={f.auto}
            required={f.required}
            maxLength={f.max}
            value={contact[f.key]}
            onChange={set(f.key)}
            className={FIELD}
          />
        </div>
      ))}
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-note`} className={LABEL}>Dodatkowe uwagi</label>
        <textarea id={`${idPrefix}-note`} rows={3} maxLength={1000} value={contact.note} onChange={set('note')} className={FIELD} />
      </div>

      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <label className="flex cursor-pointer items-start gap-3 text-sm text-graphite-muted sm:col-span-2">
        <input type="checkbox" required checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1 h-4 w-4 accent-graphite" />
        <span>
          Wiem, że moje dane{messages?.length ? ' i zapis rozmowy' : ''} trafią do pracowni w celu odpowiedzi na zapytanie, zgodnie z{' '}
          <a href="/polityka-prywatnosci" target="_blank" className="text-graphite underline">polityką prywatności</a>. *
        </span>
      </label>

      {error && (
        <div role="alert" className="border-l-2 border-bronze bg-limestone-alt p-4 text-sm text-graphite sm:col-span-2">{error}</div>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="cursor-pointer border border-graphite bg-graphite px-8 py-4 text-xs font-medium tracking-[0.14em] uppercase text-limestone transition-colors hover:border-bronze hover:bg-bronze disabled:opacity-50"
        >
          {status === 'sending' ? 'Wysyłanie…' : 'Wyślij zapytanie →'}
        </button>
      </div>
    </form>
  );
}
