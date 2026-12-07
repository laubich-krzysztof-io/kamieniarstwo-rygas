import { useCallback, useEffect, useRef } from 'react';
import type { LeadContact } from './LeadForm';

const IDLE_MS = 15 * 60 * 1000;
const MAX_KEEPALIVE_BYTES = 60_000;
const MAX_MESSAGES = 20;

type Message = { role: 'user' | 'assistant'; content: string };

interface LeadState {
  contact: LeadContact;
  /** Ile wiadomości z rozmowy jest już w e-mailu do pracowni. */
  sentCount: number;
  sending: boolean;
}

/**
 * Po wysłaniu kontaktu: jeśli klient pisze dalej, pracownia dostaje uzupełnienie
 * po 15 minutach ciszy albo przy zamknięciu strony. Bez zostawionego kontaktu nic nie jest wysyłane.
 * Licznik rośnie dopiero po potwierdzeniu z serwera, więc nieudana wysyłka zostaje do ponowienia.
 */
export function useLeadFollowUp(messages: Message[]) {
  const lead = useRef<LeadState | null>(null);
  const latest = useRef(messages);
  latest.current = messages;

  const flush = useCallback(() => {
    const current = lead.current;
    if (!current || current.sending) return;
    const snapshot = latest.current;
    if (snapshot.length <= current.sentCount) return;

    const payload = JSON.stringify({
      ...current.contact,
      messages: snapshot.slice(-MAX_MESSAGES),
      privacyAccepted: true,
      followUp: true,
    });
    current.sending = true;
    void fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: new TextEncoder().encode(payload).length < MAX_KEEPALIVE_BYTES,
    })
      .then((response) => {
        if (response.ok) current.sentCount = snapshot.length;
      })
      .catch(() => {})
      .finally(() => {
        current.sending = false;
      });
  }, []);

  useEffect(() => {
    if (!lead.current) return;
    const timer = window.setTimeout(flush, IDLE_MS);
    return () => window.clearTimeout(timer);
  }, [messages, flush]);

  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [flush]);

  const rememberLead = useCallback((contact: LeadContact) => {
    lead.current = { contact, sentCount: latest.current.length, sending: false };
  }, []);

  /** Po „Wyczyść” tworzymy nowy obiekt stanu, żeby trwająca wysyłka nie nadpisała licznika nowej rozmowy. */
  const resetLeadCount = useCallback(() => {
    const current = lead.current;
    if (current) lead.current = { contact: current.contact, sentCount: 0, sending: false };
  }, []);

  return { rememberLead, resetLeadCount };
}
