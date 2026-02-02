# Deployment na Railway — Instrukcja krok po kroku

## Wymagania wstępne

- Konto na [Railway](https://railway.app)
- Repozytorium Git (GitHub)

---

## Krok 1: Utwórz projekt na Railway

1. Zaloguj się na https://railway.app
2. Kliknij **"New Project"**
3. Wybierz **"Deploy from GitHub repo"**
4. Połącz swoje konto GitHub i wybierz to repozytorium

## Krok 2: Dodaj bazę danych PostgreSQL

1. W panelu projektu kliknij **"+ New"** → **"Database"** → **"Add PostgreSQL"**
2. Railway automatycznie utworzy bazę danych
3. **WAŻNE:** Połącz PostgreSQL z Twoim serwisem — kliknij na serwis PostgreSQL, przejdź do **"Connect"** i upewnij się, że `DATABASE_URL` jest widoczne jako zmienna w Twoim serwisie aplikacji

## Krok 3: Ustaw zmienne środowiskowe

Kliknij na serwis aplikacji → **"Variables"** → **"New Variable"**. Dodaj:

| Zmienna        | Wartość                        | Opis                                 |
|----------------|--------------------------------|--------------------------------------|
| `DATABASE_URL`  | *(automatycznie z PostgreSQL)* | Połączenie do bazy danych            |
| `APP_PASSWORD`  | `twoje-haslo`                  | Hasło do logowania w aplikacji       |
| `JWT_SECRET`    | `losowy-ciag-min-32-znakow`    | Sekret do podpisywania sesji JWT     |

**Ważne:** `DATABASE_URL` powinno być ustawione automatycznie po połączeniu PostgreSQL.

Aby wygenerować bezpieczny JWT_SECRET, otwórz terminal i wpisz:
```bash
openssl rand -base64 32
```

## Krok 4: Deploy

Railway automatycznie zbuduje aplikację używając Dockerfile'a.

Proces:
1. Instalacja zależności (`npm ci`)
2. Generowanie klienta Prisma (`prisma generate`)
3. Budowanie Next.js (`next build`)
4. Przy starcie: migracja bazy (`prisma migrate deploy`) → uruchomienie serwera

## Krok 5: Wygeneruj domenę

1. Kliknij na serwis aplikacji → **"Settings"** → **"Networking"**
2. Kliknij **"Generate Domain"** (dostaniesz URL typu `xxx.up.railway.app`)
3. Otwórz URL w przeglądarce
4. Zaloguj się hasłem z `APP_PASSWORD`

---

## Jak korzystać

1. **Zaloguj się** hasłem ustawionym w `APP_PASSWORD`
2. **Stwórz agenta** — kliknij "+ Nowy Agent"
3. **Skonfiguruj**:
   - Wpisz prompt systemowy
   - Dodaj sub-agenty (maks. 5) — każdy z własnym promptem, modelem i temperaturą
   - Wgraj pliki do bazy wiedzy
   - Wybierz tryb orkiestracji (sekwencyjny/równoległy)
4. **Uruchom agenta** — przejdź do trybu Chat lub Formularz
5. **Podaj klucz API Anthropic** (przechowywany tylko w przeglądarce)

---

## Rozwiązywanie problemów

### Aplikacja nie startuje
- Sprawdź logi w panelu Railway (kliknij na serwis → **"Deployments"** → kliknij na deployment)
- Upewnij się, że `DATABASE_URL` jest ustawione

### Błąd połączenia z bazą
- Sprawdź czy PostgreSQL jest połączony z serwisem aplikacji
- W panelu PostgreSQL → **"Connect"** → skopiuj connection string i wklej ręcznie do zmiennych

### Port / Healthcheck
- Aplikacja słucha na porcie 3000 (ustawiony w Dockerfile)
- Railway automatycznie mapuje port

---

## Aktualizacje

Po każdym `git push`, Railway automatycznie przebuduje i wdroży aplikację.
