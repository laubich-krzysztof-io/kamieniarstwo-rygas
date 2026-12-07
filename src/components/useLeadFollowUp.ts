import { useCallback, useEffect, useRef } from 'react';
import type { LeadContact } from './LeadForm';

const IDLE_MS = 15 * 60 * 1000;

type Message = { role: 'user' | 'assistant'; content: string };

/**
 * Po wysłaniu kontaktu: jeśli klient pisze dalej, pracownia dostaje jedno uzupełnienie
 * po 15 minutach ciszy albo przy zamknięciu strony. Bez zostawionego kontaktu nic nie jest wysyłane.
 */
export function useLeadFollowUp(messages: Message[]) {
  const lead = useRef<{ contact: LeadContact; sentCount: number; done: boolean } | null>(null);
  const latest = useRef(messages);
  latest.current = messages;

  const flush = useCallback(() => {
    const current = lead.current;
    if (!current || current.done || latest.current.length <= current.sentCount) return;
    current.done = true;
    const payload = JSON.stringify({
      ...current.contact,
      messages: latest.current,
      privacyAccepted: true,
      followUp: true,
    });
    void fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: payload.length < 60_000,
    }).catch(() => {});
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

  return useCallback((contact: LeadContact) => {
    lead.current = { contact, sentCount: latest.current.length, done: false };
  }, []);
}
