# Uruchomienie: strona + doradca AI + zapytania na e-mail

## 1. Zmienne środowiskowe (Vercel → Settings → Environment Variables)
Wzór w `.env.example`: `ANTHROPIC_API_KEY`, `BREVO_API_KEY`, `LEAD_EMAIL_TO`, `LEAD_EMAIL_FROM`.
Opcjonalnie `ANTHROPIC_MODEL` (domyślnie `claude-haiku-5-5`). Jeśli zmienna jest już ustawiona w Vercel, ma pierwszeństwo.

- W konsoli Anthropic ustaw miesięczny limit wydatków. Limit zapytań w kodzie działa tylko w obrębie jednej instancji.
- Nadawcę trzeba zweryfikować w Brevo, a domenę uwierzytelnić w Brevo (rekordy DNS: kod Brevo, DKIM, DMARC).

## 2. Do potwierdzenia z właścicielem przed publikacją
- [ ] Wszystkie stawki w `src/data/pricingConfig.ts`, potem `PRICES_CONFIRMED = true`
- [ ] Informacja o bezpłatnym pomiarze, rok 2004, obszar działania, godziny
- [ ] Opisy i pochodzenie granitów w `src/data/granites.ts`
- [ ] Zdjęcia realizacji (`public/images/`)
- [ ] Adres e-mail na zgłoszenia, NIP
- [ ] Polityka prywatności (`src/pages/polityka-prywatnosci.astro`), umowy powierzenia, potem `APPROVED = true`
- [ ] Odpowiedzi na częste pytania: czas oczekiwania, montaż, gwarancja

## 3. Przed zmianą DNS
- [ ] Zapytać, czy poczta firmowa działa na obecnym hostingu lub domenie
- [ ] Spisać i zrzucić ekranem WSZYSTKIE rekordy: A, AAAA, CNAME, MX, TXT (SPF, DKIM, DMARC), SRV, NS
- [ ] Zmieniać tylko rekordy strony (A / CNAME wskazane przez Vercel); serwerów nazw nie ruszać bez potrzeby
- [ ] Po zmianie wysłać i odebrać testowy e-mail

## 4. Test po wdrożeniu
- [ ] Pytanie do doradcy, odpowiedź zaznacza orientacyjność cen
- [ ] Formularz z kalkulatora i z czatu: e-mail dochodzi na skrzynkę firmy
- [ ] Uzupełnienie rozmowy po zamknięciu karty (przeglądarki mobilne nie gwarantują dostarczenia)
