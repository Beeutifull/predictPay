# PredictPay Backend

Backend server za PredictPay aplikaciju - AI-osnovan SaaS za predviđanje novčanih tokova i optimizaciju naplate.

## Tehnologije

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT autentifikacija

## Preduslov

- Node.js 16+
- PostgreSQL

## Postavljanje

1. Klonirajte repozitorijum
2. Instalirajte zavisnosti:
   ```
   npm install
   ```
3. Kreirajte `.env` fajl po ugledu na `.env.example`
4. Kreirajte PostgreSQL bazu podataka
5. Podesite `DATABASE_URL` u `.env` fajlu
6. Pokrenite migracije:
   ```
   npm run prisma:migrate
   ```
7. (Opciono) Seedujte bazu podataka testnim podacima:
   ```
   npm run seed
   ```

## Razvoj

Za pokretanje servera u development modu:

```
npm run dev
```

Server će biti dostupan na `http://localhost:3000` (ili portu definisanom u `.env` fajlu).

## Produkcija

Za pripremu za produkciju:

```
npm run build
```

Za pokretanje u produkciji:

```
npm start
```

## API Dokumentacija

### Autentifikacija

- `POST /api/auth/register` - Registracija novog korisnika
- `POST /api/auth/login` - Prijava korisnika
- `POST /api/auth/refresh-token` - Obnavljanje tokena
- `POST /api/auth/forgot-password` - Zahtev za resetovanje lozinke
- `POST /api/auth/reset-password` - Resetovanje lozinke

### Klijenti

- `GET /api/clients` - Lista svih klijenata
- `GET /api/clients/:id` - Detalji pojedinačnog klijenta
- `GET /api/clients/:id/invoices` - Fakture klijenta
- `POST /api/clients` - Kreiranje novog klijenta
- `PUT /api/clients/:id` - Ažuriranje klijenta
- `DELETE /api/clients/:id` - Brisanje klijenta
- `POST /api/clients/:id/update-payment-profile` - Ažuriranje profila plaćanja klijenta

### Fakture

- `GET /api/invoices` - Lista svih faktura (sa filterima)
- `GET /api/invoices/stats` - Statistika faktura
- `GET /api/invoices/:id` - Detalji pojedinačne fakture
- `POST /api/invoices` - Kreiranje nove fakture
- `PUT /api/invoices/:id` - Ažuriranje fakture
- `DELETE /api/invoices/:id` - Brisanje fakture

### Predviđanja novčanih tokova

- `GET /api/forecast/cashflow` - Predviđanje novčanih tokova

### Podsetnici

- `GET /api/reminders/templates` - Lista šablona za podsetnike
- `GET /api/reminders/templates/:id` - Detalji pojedinačnog šablona
- `POST /api/reminders/templates` - Kreiranje novog šablona
- `PUT /api/reminders/templates/:id` - Ažuriranje šablona
- `DELETE /api/reminders/templates/:id` - Brisanje šablona
- `GET /api/reminders` - Istorija poslatih podsetnika
- `POST /api/reminders/send` - Manuelno slanje podsetnika
- `POST /api/reminders/schedule` - Automatsko zakazivanje podsetnika za danas

### Podešavanja

- `GET /api/settings` - Čitanje podešavanja
- `PUT /api/settings` - Ažuriranje podešavanja

### Integracije

- `GET /api/integrations` - Lista svih integracija
- `GET /api/integrations/:id` - Detalji pojedinačne integracije
- `POST /api/integrations` - Kreiranje nove integracije
- `PUT /api/integrations/:id` - Ažuriranje integracije
- `DELETE /api/integrations/:id` - Brisanje integracije
- `POST /api/integrations/:id/sync` - Sinhronizacija integracije
- `GET /api/integrations/quickbooks/callback` - OAuth callback za QuickBooks
