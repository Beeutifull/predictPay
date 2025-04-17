## Sadržaj

1. [Uvod i pregled sistema](#1-uvod-i-pregled-sistema)
2. [Arhitektura sistema](#2-arhitektura-sistema)
3. [Frontend implementacija](#3-frontend-implementacija)
   - [Tehnički stack](#31-tehnički-stack)
   - [Struktura projekta](#32-struktura-projekta)
   - [Ključne komponente](#33-ključne-komponente)
   - [UI komponente](#34-ui-komponente)
   - [Hooks](#35-hooks)
   - [State management](#36-state-management)
4. [API specifikacija](#4-api-specifikacija)
   - [Autentifikacija](#41-autentifikacija)
   - [Fakture](#42-fakture)
   - [Klijenti](#43-klijenti)
   - [Novčani tokovi i predviđanja](#44-novčani-tokovi-i-predviđanja)
   - [Podsetnici](#45-podsetnici)
   - [Podešavanja i integracije](#46-podešavanja-i-integracije)
5. [Backend implementacija](#5-backend-implementacija)
   - [Preporučeni tehnički stack](#51-preporučeni-tehnički-stack)
   - [Model baze podataka](#52-model-baze-podataka)
   - [Servisni sloj](#53-servisni-sloj)
   - [Algoritam predikcije](#54-algoritam-predikcije)
   - [Integracije sa eksternim sistemima](#55-integracije-sa-eksternim-sistemima)
6. [Sigurnost](#6-sigurnost)
7. [Test podaci](#7-test-podaci)
8. [Deployment](#8-deployment)
9. [Zaključak i dalji razvoj](#9-zaključak-i-dalji-razvoj)

---

## 1. Uvod i pregled sistema

PredictPay je SaaS rešenje za mala i srednja preduzeća (MSP) koje koristi veštačku inteligenciju da pomogne MSP-ima u upravljanju novčanim tokovima i optimizaciji naplate. Aplikacija rešava kritičan problem nepredvidivosti novčanih tokova kroz:

- Predviđanje kada će klijenti platiti fakture
- Automatizaciju procesa naplate
- Pružanje analitičkih uvida u novčane tokove
- Identifikovanje rizičnih klijenata
- Integrisanje sa postojećim računovodstvenim softverima

### Ciljni korisnici
- Mala i srednja preduzeća (sa 500.000€-50M€ godišnjeg prihoda)
- Posebno relevantno za građevinski sektor, marketinške agencije i maloprodaju/veleprodaju

### Ključne funkcionalnosti MVP-a
1. Registracija i autentifikacija korisnika
2. Integracija sa jednim računovodstvenim softverom
3. Import faktura i podataka o plaćanju
4. Dashboard novčanih tokova
5. Predviđanje datuma plaćanja
6. Automatizacija podsetnika za naplatu
7. Administracija i podešavanja

---

## 2. Arhitektura sistema

PredictPay koristi modernu, slojevitu arhitekturu:

### Frontend Arhitektura
- Single Page Application (SPA) bazirana na React-u
- Komunikacija sa backendom preko RESTful API-ja
- Zustand za state management
- React Query za upravljanje serverskim stanjem i keširanjem

### Backend Arhitektura
- RESTful API implementiran u Node.js (Express.js)
- Mikroservisna arhitektura organizovana prema domenima
- PostgreSQL baza podataka
- JWT autentifikacija

### Integracije
- Računovodstveni softver (MVP: QuickBooks ili Xero)
- Email servis za slanje podsetnika
- SMS gateway (opciono)

### Dijagram arhitekture

```
┌─────────────────┐      ┌───────────────────┐      ┌─────────────────┐
│                 │      │                   │      │                 │
│  React Frontend │◄────►│  Express.js API   │◄────►│  PostgreSQL DB  │
│                 │      │                   │      │                 │
└─────────────────┘      └───────┬───────────┘      └─────────────────┘
                                 │
                                 ▼
                         ┌───────────────────┐
                         │  Eksterni servisi │
                         │ - QuickBooks/Xero │
                         │ - Email servis    │
                         │ - SMS gateway     │
                         └───────────────────┘
```

---

## 3. Frontend implementacija

### 3.1 Tehnički stack

Frontend PredictPay-a koristi sledeće tehnologije:

- **React 18+**: Biblioteka za izgradnju korisničkog interfejsa
- **TypeScript**: Za statičku tipizaciju
- **Vite**: Brzi build tool za razvoj
- **React Router 6**: Rutiranje na klijentskoj strani
- **React Query**: Upravljanje serverskim stanjem i keširanje
- **Zustand**: Lightweight biblioteka za state management
- **React Hook Form**: Upravljanje formama
- **Zod**: Validacija formi i tipova
- **Tailwind CSS**: Utility-first CSS framework
- **Headless UI**: Pristupačne komponente korisničkog interfejsa
- **Recharts**: Vizuelizacija podataka
- **date-fns**: Rad sa datumima

### 3.2 Struktura projekta

```
src/
  ├── assets/           # Statični resursi (slike, fontovi)
  ├── components/       # Deljene komponente
  │   ├── ui/           # Osnovne UI komponente (Button, Input, itd.)
  │   ├── forms/        # Komponente za forme
  │   ├── charts/       # Komponente za vizuelizaciju podataka
  │   └── layout/       # Layout komponente (header, sidebar, itd.)
  ├── features/         # Organizovano po domenima
  │   ├── auth/         # Autentifikacija
  │   ├── dashboard/    # Dashboard
  │   ├── invoices/     # Fakture
  │   ├── clients/      # Klijenti
  │   ├── reminders/    # Podsetnici
  │   └── settings/     # Podešavanja
  ├── hooks/            # Deljeni React hook-ovi
  ├── lib/              # Utility funkcije
  ├── services/         # API servisi
  ├── stores/           # Zustand stores
  └── types/            # TypeScript definicije tipova
```

### 3.3 Ključne komponente

#### 3.3.1 Autentifikacija

**Stranice**:
- `LoginPage.tsx`: Prijava korisnika
- `RegisterPage.tsx`: Registracija novih korisnika
- `ForgotPasswordPage.tsx`: Resetovanje lozinke

**Store**:
- `authStore.ts`: Upravlja stanjem autentifikacije

#### 3.3.2 Dashboard

**Stranice**:
- `DashboardPage.tsx`: Prikazuje pregled finansijskog stanja, grafike novčanih tokova, i nadolazeće fakture

**Komponente**:
- `CashflowChart.tsx`: Vizuelizacija novčanih tokova

#### 3.3.3 Fakture

**Stranice**:
- `InvoicesPage.tsx`: Lista svih faktura sa filtriranjem
- `InvoiceDetailPage.tsx`: Detalji pojedinačne fakture
- `InvoiceFormPage.tsx`: Kreiranje i izmena faktura

**Komponente**:
- `InvoiceFilterForm.tsx`: Filtriranje faktura
- `InvoiceForm.tsx`: Forma za kreiranje/izmenu fakture

#### 3.3.4 Klijenti

**Stranice**:
- `ClientsPage.tsx`: Lista svih klijenata sa pretragom
- `ClientDetailPage.tsx`: Detalji klijenta i njegove fakture
- `ClientFormPage.tsx`: Kreiranje i izmena klijenata

**Komponente**:
- `ClientForm.tsx`: Forma za kreiranje/izmenu klijenta

#### 3.3.5 Podsetnici

**Stranice**:
- `RemindersPage.tsx`: Upravljanje šablonima za podsetnike i istorijom slanja

#### 3.3.6 Podešavanja

**Stranice**:
- `SettingsPage.tsx`: Profil, podešavanja kompanije i integracije

### 3.4 UI komponente

PredictPay koristi modularni pristup UI komponentama:

- `Button.tsx`: Dugme sa varijantama (primary, secondary, outline, ghost)
- `Input.tsx`: Input polje sa validacijom
- `Select.tsx`: Dropdown komponenta
- `LoadingScreen.tsx`: Ekran za učitavanje
- `ErrorBoundary.tsx`: Hvatanje i prikazivanje grešaka

### 3.5 Hooks

Aplikacija koristi custom React hooks za enkapsulaciju poslovne logike:

- `useInvoices.ts`: CRUD operacije za fakture
- `useClients.ts`: CRUD operacije za klijente
- `useCashflow.ts`: Dohvatanje podataka o novčanim tokovima

### 3.6 State management

- **Zustand** za globalno stanje (autentifikacija)
- **React Query** za serversko stanje i keširanje
- **React Hook Form** za stanje formi

---

## 4. API specifikacija

### 4.1 Autentifikacija

#### Registracija korisnika
```
POST /api/auth/register
```

**Request Body**:
```json
{
  \"email\": \"korisnik@example.com\",
  \"password\": \"sigurna-lozinka\",
  \"firstName\": \"Ime\",
  \"lastName\": \"Prezime\",
  \"companyName\": \"Moja Kompanija\"
}
```

**Response (200 OK)**:
```json
{
  \"user\": {
    \"id\": 1,
    \"email\": \"korisnik@example.com\",
    \"firstName\": \"Ime\",
    \"lastName\": \"Prezime\",
    \"companyId\": 1
  },
  \"token\": \"jwt-token\"
}
```

#### Prijava korisnika
```
POST /api/auth/login
```

**Request Body**:
```json
{
  \"email\": \"korisnik@example.com\",
  \"password\": \"sigurna-lozinka\"
}
```

**Response (200 OK)**:
```json
{
  \"user\": {
    \"id\": 1,
    \"email\": \"korisnik@example.com\",
    \"firstName\": \"Ime\",
    \"lastName\": \"Prezime\",
    \"companyId\": 1
  },
  \"token\": \"jwt-token\"
}
```

#### Obnavljanje tokena
```
POST /api/auth/refresh-token
```

**Request Body**:
```json
{
  \"refreshToken\": \"refresh-token\"
}
```

**Response (200 OK)**:
```json
{
  \"token\": \"new-jwt-token\",
  \"refreshToken\": \"new-refresh-token\"
}
```

#### Zahtev za resetovanje lozinke
```
POST /api/auth/forgot-password
```

**Request Body**:
```json
{
  \"email\": \"korisnik@example.com\"
}
```

**Response (200 OK)**:
```json
{
  \"message\": \"Email za resetovanje lozinke je poslat.\"
}
```

#### Resetovanje lozinke
```
POST /api/auth/reset-password
```

**Request Body**:
```json
{
  \"token\": \"reset-token\",
  \"password\": \"nova-lozinka\"
}
```

**Response (200 OK)**:
```json
{
  \"message\": \"Lozinka je uspešno resetovana.\"
}
```

### 4.2 Fakture

#### Dobijanje svih faktura
```
GET /api/invoices
```

**Query Parameters**:
- `status`: Filter po statusu ('draft', 'sent', 'paid', 'overdue')
- `clientId`: Filter po ID-u klijenta
- `dateFrom`: Filter od datuma (yyyy-MM-dd)
- `dateTo`: Filter do datuma (yyyy-MM-dd)
- `minAmount`: Minimalni iznos
- `maxAmount`: Maksimalni iznos
- `_sort`: Polje za sortiranje
- `_order`: Redosled sortiranja ('asc', 'desc')
- `_limit`: Ograničenje broja rezultata

**Response (200 OK)**:
```json
[
  {
    \"id\": 1,
    \"number\": \"INV-001\",
    \"amount\": 1500.00,
    \"issueDate\": \"2023-01-15\",
    \"dueDate\": \"2023-02-15\",
    \"paymentDate\": null,
    \"status\": \"sent\",
    \"clientId\": 1,
    \"clientName\": \"Kompanija ABC\",
    \"predictedPaymentDate\": \"2023-02-20\"
  }
]
```

#### Dobijanje pojedinačne fakture
```
GET /api/invoices/:id
```

**Response (200 OK)**:
```json
{
  \"id\": 1,
  \"number\": \"INV-001\",
  \"amount\": 1500.00,
  \"issueDate\": \"2023-01-15\",
  \"dueDate\": \"2023-02-15\",
  \"paymentDate\": null,
  \"status\": \"sent\",
  \"clientId\": 1,
  \"clientName\": \"Kompanija ABC\",
  \"predictedPaymentDate\": \"2023-02-20\"
}
```

#### Kreiranje fakture
```
POST /api/invoices
```

**Request Body**:
```json
{
  \"number\": \"INV-002\",
  \"amount\": 2000.00,
  \"issueDate\": \"2023-01-20\",
  \"dueDate\": \"2023-02-20\",
  \"status\": \"draft\",
  \"clientId\": 2
}
```

**Response (201 Created)**:
```json
{
  \"id\": 2,
  \"number\": \"INV-002\",
  \"amount\": 2000.00,
  \"issueDate\": \"2023-01-20\",
  \"dueDate\": \"2023-02-20\",
  \"paymentDate\": null,
  \"status\": \"draft\",
  \"clientId\": 2,
  \"clientName\": \"Kompanija XYZ\",
  \"predictedPaymentDate\": \"2023-02-25\"
}
```

#### Ažuriranje fakture
```
PUT /api/invoices/:id
```

**Request Body**:
```json
{
  \"status\": \"paid\",
  \"paymentDate\": \"2023-02-18\"
}
```

**Response (200 OK)**:
```json
{
  \"id\": 1,
  \"number\": \"INV-001\",
  \"amount\": 1500.00,
  \"issueDate\": \"2023-01-15\",
  \"dueDate\": \"2023-02-15\",
  \"paymentDate\": \"2023-02-18\",
  \"status\": \"paid\",
  \"clientId\": 1,
  \"clientName\": \"Kompanija ABC\",
  \"predictedPaymentDate\": \"2023-02-20\"
}
```

#### Brisanje fakture
```
DELETE /api/invoices/:id
```

**Response (204 No Content)**

### 4.3 Klijenti

#### Dobijanje svih klijenata
```
GET /api/clients
```

**Response (200 OK)**:
```json
[
  {
    \"id\": 1,
    \"name\": \"Kompanija ABC\",
    \"email\": \"kontakt@abc.com\",
    \"phone\": \"+381 11 123 4567\",
    \"paymentProfile\": {
      \"averagePaymentTime\": 7,
      \"onTimePaymentRate\": 0.85,
      \"latePaymentRate\": 0.15,
      \"totalOutstanding\": 3000.00
    }
  }
]
```

#### Dobijanje pojedinačnog klijenta
```
GET /api/clients/:id
```

**Response (200 OK)**:
```json
{
  \"id\": 1,
  \"name\": \"Kompanija ABC\",
  \"email\": \"kontakt@abc.com\",
  \"phone\": \"+381 11 123 4567\",
  \"paymentProfile\": {
    \"averagePaymentTime\": 7,
    \"onTimePaymentRate\": 0.85,
    \"latePaymentRate\": 0.15,
    \"totalOutstanding\": 3000.00
  }
}
```

#### Dobijanje faktura klijenta
```
GET /api/clients/:id/invoices
```

**Response (200 OK)**:
```json
[
  {
    \"id\": 1,
    \"number\": \"INV-001\",
    \"amount\": 1500.00,
    \"issueDate\": \"2023-01-15\",
    \"dueDate\": \"2023-02-15\",
    \"paymentDate\": null,
    \"status\": \"sent\",
    \"clientId\": 1
  }
]
```

#### Kreiranje klijenta
```
POST /api/clients
```

**Request Body**:
```json
{
  \"name\": \"Kompanija DEF\",
  \"email\": \"kontakt@def.com\",
  \"phone\": \"+381 11 765 4321\"
}
```

**Response (201 Created)**:
```json
{
  \"id\": 3,
  \"name\": \"Kompanija DEF\",
  \"email\": \"kontakt@def.com\",
  \"phone\": \"+381 11 765 4321\"
}
```

#### Ažuriranje klijenta
```
PUT /api/clients/:id
```

**Request Body**:
```json
{
  \"phone\": \"+381 11 888 9999\"
}
```

**Response (200 OK)**:
```json
{
  \"id\": 1,
  \"name\": \"Kompanija ABC\",
  \"email\": \"kontakt@abc.com\",
  \"phone\": \"+381 11 888 9999\",
  \"paymentProfile\": {
    \"averagePaymentTime\": 7,
    \"onTimePaymentRate\": 0.85,
    \"latePaymentRate\": 0.15,
    \"totalOutstanding\": 3000.00
  }
}
```

#### Brisanje klijenta
```
DELETE /api/clients/:id
```

**Response (204 No Content)**

### 4.4 Novčani tokovi i predviđanja

#### Dobijanje prognoze novčanih tokova
```
GET /api/forecast/cashflow
```

**Query Parameters**:
- `days`: Broj dana za predviđanje (default: 30)

**Response (200 OK)**:
```json
[
  {
    \"date\": \"2023-03-01\",
    \"inflow\": 5000.00,
    \"outflow\": 2000.00,
    \"balance\": 3000.00
  },
  {
    \"date\": \"2023-03-02\",
    \"inflow\": 1000.00,
    \"outflow\": 500.00,
    \"balance\": 3500.00
  }
]
```

### 4.5 Podsetnici

#### Dobijanje šablona za podsetnike
```
GET /api/reminders/templates
```

**Response (200 OK)**:
```json
[
  {
    \"id\": 1,
    \"name\": \"Podsetnik pre dospeća\",
    \"subject\": \"Obaveštenje o nadolazećoj fakturi\",
    \"body\": \"Poštovani {client_name}, želimo da vas podsetimo da faktura {invoice_number} dospeva za plaćanje {due_date}.\",
    \"type\": \"email\",
    \"timing\": -3
  }
]
```

#### Kreiranje šablona za podsetnike
```
POST /api/reminders/templates
```

**Request Body**:
```json
{
  \"name\": \"Podsetnik nakon dospeća\",
  \"subject\": \"Dospela faktura\",
  \"body\": \"Poštovani {client_name}, obaveštavamo vas da je faktura {invoice_number} dospela za plaćanje {due_date}.\",
  \"type\": \"email\",
  \"timing\": 1
}
```

**Response (201 Created)**:
```json
{
  \"id\": 2,
  \"name\": \"Podsetnik nakon dospeća\",
  \"subject\": \"Dospela faktura\",
  \"body\": \"Poštovani {client_name}, obaveštavamo vas da je faktura {invoice_number} dospela za plaćanje {due_date}.\",
  \"type\": \"email\",
  \"timing\": 1
}
```

#### Dobijanje istorije podsetnika
```
GET /api/reminders
```

**Response (200 OK)**:
```json
[
  {
    \"id\": 1,
    \"invoiceId\": 1,
    \"templateId\": 1,
    \"sentAt\": \"2023-02-12T10:30:00Z\",
    \"status\": \"sent\"
  }
]
```

#### Manuelno slanje podsetnika
```
POST /api/reminders/send
```

**Request Body**:
```json
{
  \"invoiceId\": 2,
  \"templateId\": 1
}
```

**Response (200 OK)**:
```json
{
  \"id\": 2,
  \"invoiceId\": 2,
  \"templateId\": 1,
  \"sentAt\": \"2023-03-01T14:25:00Z\",
  \"status\": \"sent\"
}
```

### 4.6 Podešavanja i integracije

#### Dobijanje podešavanja
```
GET /api/settings
```

**Response (200 OK)**:
```json
{
  \"companyId\": 1,
  \"notificationEmail\": \"obaveštenja@kompanija.com\",
  \"timezone\": \"Europe/Belgrade\",
  \"preferences\": {
    \"emailNotifications\": true,
    \"defaultReminderDays\": 3
  }
}
```

#### Ažuriranje podešavanja
```
PUT /api/settings
```

**Request Body**:
```json
{
  \"notificationEmail\": \"novi@kompanija.com\",
  \"preferences\": {
    \"emailNotifications\": false
  }
}
```

**Response (200 OK)**:
```json
{
  \"companyId\": 1,
  \"notificationEmail\": \"novi@kompanija.com\",
  \"timezone\": \"Europe/Belgrade\",
  \"preferences\": {
    \"emailNotifications\": false,
    \"defaultReminderDays\": 3
  }
}
```

#### Dobijanje integracija
```
GET /api/integrations
```

**Response (200 OK)**:
```json
[
  {
    \"id\": 1,
    \"type\": \"quickbooks\",
    \"status\": \"connected\",
    \"lastSync\": \"2023-02-28T23:00:00Z\",
    \"config\": {
      \"realmId\": \"123456789\",
      \"sandboxMode\": false
    }
  }
]
```

#### Dodavanje integracije
```
POST /api/integrations
```

**Request Body**:
```json
{
  \"type\": \"xero\",
  \"config\": {
    \"tenantId\": \"abc123def456\",
    \"sandboxMode\": true
  }
}
```

**Response (201 Created)**:
```json
{
  \"id\": 2,
  \"type\": \"xero\",
  \"status\": \"connected\",
  \"lastSync\": null,
  \"config\": {
    \"tenantId\": \"abc123def456\",
    \"sandboxMode\": true
  }
}
```

#### Sinhronizacija integracije
```
POST /api/integrations/:id/sync
```

**Response (200 OK)**:
```json
{
  \"id\": 1,
  \"type\": \"quickbooks\",
  \"status\": \"connected\",
  \"lastSync\": \"2023-03-01T12:00:00Z\",
  \"config\": {
    \"realmId\": \"123456789\",
    \"sandboxMode\": false
  }
}
```

---

## 5. Backend implementacija

### 5.1 Preporučeni tehnički stack

- **Jezik**: TypeScript/JavaScript
- **Runtime**: Node.js 16+
- **Framework**: Express.js
- **ORM**: Prisma (za interakciju sa PostgreSQL)
- **Validacija**: Zod ili Joi
- **Autentifikacija**: Passport.js sa JWT strategijom
- **Dokumentacija**: Swagger/OpenAPI

### 5.2 Model baze podataka

#### Users
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  company_id INTEGER NOT NULL REFERENCES companies(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Companies
```sql
CREATE TABLE companies (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Clients
```sql
CREATE TABLE clients (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  company_id INTEGER NOT NULL REFERENCES companies(id),
  payment_profile JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Invoices
```sql
CREATE TABLE invoices (
  id SERIAL PRIMARY KEY,
  number VARCHAR(100) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  payment_date DATE,
  status VARCHAR(20) NOT NULL,
  client_id INTEGER NOT NULL REFERENCES clients(id),
  company_id INTEGER NOT NULL REFERENCES companies(id),
  predicted_payment_date DATE,
  external_id VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### ReminderTemplates
```sql
CREATE TABLE reminder_templates (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  type VARCHAR(20) NOT NULL,
  timing INTEGER NOT NULL,
  company_id INTEGER NOT NULL REFERENCES companies(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Reminders
```sql
CREATE TABLE reminders (
  id SERIAL PRIMARY KEY,
  invoice_id INTEGER NOT NULL REFERENCES invoices(id),
  template_id INTEGER NOT NULL REFERENCES reminder_templates(id),
  sent_at TIMESTAMP,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Settings
```sql
CREATE TABLE settings (
  id SERIAL PRIMARY KEY,
  company_id INTEGER NOT NULL UNIQUE REFERENCES companies(id),
  notification_email VARCHAR(255),
  timezone VARCHAR(50) DEFAULT 'UTC',
  preferences JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Integrations
```sql
CREATE TABLE integrations (
  id SERIAL PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  config JSONB NOT NULL,
  status VARCHAR(20) NOT NULL,
  last_sync TIMESTAMP,
  company_id INTEGER NOT NULL REFERENCES companies(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5.3 Servisni sloj

Backend implementacija treba da prati princip razdvajanja odgovornosti kroz slojeve:

1. **Kontroleri**: Primaju HTTP zahteve i vraćaju odgovore
2. **Servisi**: Sadrže poslovnu logiku
3. **Repozitorijumi**: Interakcija sa bazom podataka

#### Primer strukture za Invoice modul

```
src/
  ├── controllers/
  │   └── invoiceController.ts
  ├── services/
  │   └── invoiceService.ts
  ├── repositories/
  │   └── invoiceRepository.ts
  ├── models/
  │   └── invoice.ts
  ├── middlewares/
  │   ├── auth.ts
  │   └── validation.ts
  └── routes/
      └── invoiceRoutes.ts
```

**InvoiceController.ts (primer)**:
```typescript
import { Request, Response } from 'express';
import { InvoiceService } from '../services/invoiceService';

export class InvoiceController {
  constructor(private invoiceService: InvoiceService) {}

  async getInvoices(req: Request, res: Response) {
    try {
      const filters = req.query;
      const invoices = await this.invoiceService.getInvoices(filters);
      return res.status(200).json(invoices);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  async getInvoiceById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const invoice = await this.invoiceService.getInvoiceById(parseInt(id));
      
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }
      
      return res.status(200).json(invoice);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }

  // Ostale metode za CRUD operacije
}
```

### 5.4 Algoritam predikcije

Za MVP, algoritam za predikciju datuma plaćanja može biti baziran na istorijskim podacima o plaćanju klijenta i jednostavnim statističkim metodama.

**Primer implementacije**:
```typescript
export class PaymentPredictionService {
  constructor(private invoiceRepository: InvoiceRepository) {}

  async predictPay`
}

```typescript
export class PaymentPredictionService {
  constructor(private invoiceRepository: InvoiceRepository) {}

  async predictPaymentDate(invoiceId: number): Promise<Date> {
    // Dobavljanje fakture
    const invoice = await this.invoiceRepository.findById(invoiceId, {
      include: { client: true }
    });
    
    if (!invoice) {
      throw new Error('Invoice not found');
    }
    
    // Dobavljanje istorijskih faktura za istog klijenta
    const pastInvoices = await this.invoiceRepository.findMany({
      where: {
        clientId: invoice.clientId,
        status: 'paid',
        paymentDate: { not: null }
      },
      orderBy: { dueDate: 'desc' },
      take: 5
    });
    
    if (pastInvoices.length === 0) {
      // Ako nema istorijskih podataka, pretpostavljamo plaćanje na rok
      return invoice.dueDate;
    }
    
    // Izračunavanje prosečnog kašnjenja/ranijeg plaćanja u danima
    let totalDaysDifference = 0;
    
    pastInvoices.forEach(pastInvoice => {
      const dueDate = new Date(pastInvoice.dueDate);
      const paymentDate = new Date(pastInvoice.paymentDate);
      const daysDifference = Math.floor((paymentDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
      totalDaysDifference += daysDifference;
    });
    
    const averageDaysDifference = totalDaysDifference / pastInvoices.length;
    
    // Primena prosečnog kašnjenja na trenutnu fakturu
    const predictedDate = new Date(invoice.dueDate);
    predictedDate.setDate(predictedDate.getDate() + Math.round(averageDaysDifference));
    
    return predictedDate;
  }
  
  async updateClientPaymentProfile(clientId: number): Promise<void> {
    // Dobavljanje svih plaćenih faktura klijenta
    const paidInvoices = await this.invoiceRepository.findMany({
      where: {
        clientId,
        status: 'paid',
        paymentDate: { not: null }
      }
    });
    
    if (paidInvoices.length === 0) {
      return;
    }
    
    let totalPaymentTime = 0;
    let onTimeCount = 0;
    let lateCount = 0;
    
    paidInvoices.forEach(invoice => {
      const dueDate = new Date(invoice.dueDate);
      const paymentDate = new Date(invoice.paymentDate);
      const daysDifference = Math.floor((paymentDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
      
      totalPaymentTime += daysDifference;
      
      if (daysDifference <= 0) {
        onTimeCount++;
      } else {
        lateCount++;
      }
    });
    
    const averagePaymentTime = totalPaymentTime / paidInvoices.length;
    const onTimePaymentRate = onTimeCount / paidInvoices.length;
    const latePaymentRate = lateCount / paidInvoices.length;
    
    // Dobavljanje otvorenih faktura za izračunavanje outstanding iznosa
    const outstandingInvoices = await this.invoiceRepository.findMany({
      where: {
        clientId,
        status: { in: ['sent', 'overdue'] }
      }
    });
    
    let totalOutstanding = 0;
    outstandingInvoices.forEach(invoice => {
      totalOutstanding += invoice.amount;
    });
    
    // Ažuriranje profila plaćanja klijenta
    await this.clientRepository.update({
      where: { id: clientId },
      data: {
        paymentProfile: {
          averagePaymentTime,
          onTimePaymentRate,
          latePaymentRate,
          totalOutstanding
        }
      }
    });
  }
}
```

### 5.5 Integracije sa eksternim sistemima

Backend treba da implementira integracije sa računovodstvenim softverima putem njihovih API-ja. Za MVP, fokus će biti na jednoj integraciji (npr. QuickBooks ili Xero).

#### Primer integracije sa QuickBooks-om:

```typescript
import QuickBooks from 'node-quickbooks';
import { prisma } from '../lib/prisma';

export class QuickBooksService {
  async connect(companyId: number, authCode: string): Promise<void> {
    // Implementacija OAuth flow za QuickBooks
    // 1. Razmena auth koda za access token
    // 2. Čuvanje tokena u Integration tabeli
    
    const oauthClient = new OAuthClient({
      clientId: process.env.QUICKBOOKS_CLIENT_ID,
      clientSecret: process.env.QUICKBOOKS_CLIENT_SECRET,
      environment: process.env.NODE_ENV === 'production' ? 'production' : 'sandbox',
      redirectUri: process.env.QUICKBOOKS_REDIRECT_URI
    });
    
    const { token } = await oauthClient.createToken(authCode);
    
    await prisma.integration.upsert({
      where: {
        companyId_type: {
          companyId,
          type: 'quickbooks'
        }
      },
      update: {
        config: {
          realmId: token.realmId,
          accessToken: token.access_token,
          refreshToken: token.refresh_token,
          tokenExpiresAt: new Date(Date.now() + token.expires_in * 1000)
        },
        status: 'connected'
      },
      create: {
        companyId,
        type: 'quickbooks',
        config: {
          realmId: token.realmId,
          accessToken: token.access_token,
          refreshToken: token.refresh_token,
          tokenExpiresAt: new Date(Date.now() + token.expires_in * 1000)
        },
        status: 'connected'
      }
    });
  }
  
  async syncInvoices(companyId: number): Promise<void> {
    const integration = await prisma.integration.findFirst({
      where: { companyId, type: 'quickbooks' }
    });
    
    if (!integration || integration.status !== 'connected') {
      throw new Error('QuickBooks integration not connected');
    }
    
    // Refreshing the token if needed
    if (new Date(integration.config.tokenExpiresAt) <= new Date()) {
      await this.refreshToken(companyId);
    }
    
    const qbo = new QuickBooks(
      integration.config.clientId,
      integration.config.clientSecret,
      integration.config.accessToken,
      false, // no OAuth version 1
      integration.config.realmId,
      true, // use the sandbox?
      false, // debug?
      null, // set the minor version
      '2.0', // oAuth version
      integration.config.refreshToken
    );
    
    // Fetch invoices from QuickBooks
    const invoicesResponse = await new Promise((resolve, reject) => {
      qbo.findInvoices({}, (err, invoices) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(invoices);
      });
    });
    
    // Sync with our database
    const invoices = invoicesResponse.QueryResponse.Invoice;
    
    for (const qbInvoice of invoices) {
      // Find the client or create if not exists
      let client = await prisma.client.findFirst({
        where: {
          companyId,
          externalId: qbInvoice.CustomerRef.value
        }
      });
      
      if (!client) {
        // Fetch customer details from QB
        const customerResponse = await new Promise((resolve, reject) => {
          qbo.getCustomer(qbInvoice.CustomerRef.value, (err, customer) => {
            if (err) {
              reject(err);
              return;
            }
            resolve(customer);
          });
        });
        
        client = await prisma.client.create({
          data: {
            companyId,
            name: customerResponse.DisplayName,
            email: customerResponse.PrimaryEmailAddr?.Address,
            phone: customerResponse.PrimaryPhone?.FreeFormNumber,
            externalId: customerResponse.Id
          }
        });
      }
      
      // Create or update the invoice
      await prisma.invoice.upsert({
        where: {
          companyId_externalId: {
            companyId,
            externalId: qbInvoice.Id
          }
        },
        update: {
          number: qbInvoice.DocNumber,
          amount: parseFloat(qbInvoice.TotalAmt),
          issueDate: new Date(qbInvoice.TxnDate),
          dueDate: new Date(qbInvoice.DueDate),
          status: this.mapQuickBooksStatus(qbInvoice.status)
        },
        create: {
          companyId,
          clientId: client.id,
          externalId: qbInvoice.Id,
          number: qbInvoice.DocNumber,
          amount: parseFloat(qbInvoice.TotalAmt),
          issueDate: new Date(qbInvoice.TxnDate),
          dueDate: new Date(qbInvoice.DueDate),
          status: this.mapQuickBooksStatus(qbInvoice.status)
        }
      });
    }
    
    // Update last sync time
    await prisma.integration.update({
      where: { id: integration.id },
      data: { lastSync: new Date() }
    });
  }
  
  private mapQuickBooksStatus(qbStatus: string): string {
    switch (qbStatus) {
      case 'Paid':
        return 'paid';
      case 'Overdue':
        return 'overdue';
      default:
        return 'sent';
    }
  }
  
  private async refreshToken(companyId: number): Promise<void> {
    // Implementation of token refresh logic
  }
}
```

## 6. Sigurnost

### 6.1 Autentifikacija i autorizacija

- JWT (JSON Web Tokens) za autentifikaciju
- Refresh token mehanizam za produženje sesije
- Enkripcija lozinki pomoću bcrypt
- RBAC (Role-Based Access Control) za korisnike unutar iste organizacije

### 6.2 Zaštita podataka

- HTTPS protokol za sve komunikacije
- Enkripcija osetljivih podataka u bazi
- Parameter binding za prevenciju SQL injection napada
- Validacija i sanitizacija svih ulaznih podataka
- Rate limiting za prevenciju brute force napada

### 6.3 GDPR usklađenost

- Jasna Privacy Policy
- Mogućnost izvoza podataka
- Mogućnost brisanja korisničkog naloga
- Logovanje pristupa osetljivim podacima

## 7. Test podaci

Za olakšano testiranje aplikacije, baza podataka će biti popunjena test podacima.

### 7.1 Test kompanije

```json
{
  "id": 1,
  "name": "Demo Kompanija"
}
```

### 7.2 Test korisnici

```json
[
  {
    "id": 1,
    "email": "admin@demo.com",
    "password": "hashed_password",
    "firstName": "Admin",
    "lastName": "Korisnik",
    "companyId": 1
  }
]
```

### 7.3 Test klijenti

```json
[
  {
    "id": 1,
    "name": "Klijent A",
    "email": "klijenta@primer.com",
    "phone": "+381 11 123 4567",
    "companyId": 1,
    "paymentProfile": {
      "averagePaymentTime": 3,
      "onTimePaymentRate": 0.90,
      "latePaymentRate": 0.10,
      "totalOutstanding": 5000.00
    }
  },
  {
    "id": 2,
    "name": "Klijent B",
    "email": "klijentb@primer.com",
    "phone": "+381 11 987 6543",
    "companyId": 1,
    "paymentProfile": {
      "averagePaymentTime": 10,
      "onTimePaymentRate": 0.60,
      "latePaymentRate": 0.40,
      "totalOutstanding": 8000.00
    }
  },
  {
    "id": 3,
    "name": "Klijent C",
    "email": "klijentc@primer.com",
    "phone": "+381 11 456 7890",
    "companyId": 1,
    "paymentProfile": {
      "averagePaymentTime": -2,
      "onTimePaymentRate": 1.00,
      "latePaymentRate": 0.00,
      "totalOutstanding": 0.00
    }
  }
]
```

### 7.4 Test fakture

```json
[
  {
    "id": 1,
    "number": "INV-2023-001",
    "amount": 1500.00,
    "issueDate": "2023-02-01",
    "dueDate": "2023-03-01",
    "paymentDate": null,
    "status": "sent",
    "clientId": 1,
    "companyId": 1,
    "predictedPaymentDate": "2023-03-04"
  },
  {
    "id": 2,
    "number": "INV-2023-002",
    "amount": 3000.00,
    "issueDate": "2023-02-15",
    "dueDate": "2023-03-15",
    "paymentDate": null,
    "status": "sent",
    "clientId": 2,
    "companyId": 1,
    "predictedPaymentDate": "2023-03-25"
  },
  {
    "id": 3,
    "number": "INV-2023-003",
    "amount": 2500.00,
    "issueDate": "2023-01-15",
    "dueDate": "2023-02-15",
    "paymentDate": "2023-02-10",
    "status": "paid",
    "clientId": 3,
    "companyId": 1,
    "predictedPaymentDate": "2023-02-13"
  }
]
```

## 8. Deployment

### 8.1 Infrastruktura

Za MVP, preporučuje se sledeća infrastruktura:

- **Frontend**: Vercel (za React aplikaciju)
- **Backend**: Railway ili Render (Node.js hosting)
- **Baza podataka**: Railway PostgreSQL ili Supabase
- **Email servis**: SendGrid

### 8.2 CI/CD pipeline

```
GitHub repo
   │
   ▼
GitHub Actions
   │
   ├──► Lint
   │
   ├──► Test
   │
   ├──► Build
   │
   └──► Deploy
        │
        ├──► Vercel (Frontend)
        │
        └──► Railway/Render (Backend)
```

### 8.3 Environment varijable

#### Frontend

```
VITE_API_URL=https://api.predictpay.com
VITE_QUICKBOOKS_CLIENT_ID=your_quickbooks_client_id
```

#### Backend

```
DATABASE_URL=postgresql://user:password@hostname:port/database
JWT_SECRET=your_jwt_secret
JWT_EXPIRY=1h
REFRESH_TOKEN_EXPIRY=7d
QUICKBOOKS_CLIENT_ID=your_quickbooks_client_id
QUICKBOOKS_CLIENT_SECRET=your_quickbooks_secret
SENDGRID_API_KEY=your_sendgrid_api_key
NODE_ENV=production
```

### 8.4 Deployment koraci

1. **Priprema frontend aplikacije**
   - Izgradnja produkcijske verzije: `npm run build`
   - Deployment na Vercel preko GitHub integracije

2. **Priprema backend aplikacije**
   - Izgradnja produkcijske verzije: `npm run build`
   - Migracija baze podataka: `npx prisma migrate deploy`
   - Deployment na Railway/Render preko GitHub integracije

3. **Konfiguracija domena i SSL**
   - Podešavanje prilagođenog domena
   - Automatsko obnovljanje SSL sertifikata

## 9. Zaključak i dalji razvoj

### 9.1 Rezime MVP funkcionalnosti

PredictPay MVP implementira ključne funkcionalnosti za predviđanje novčanih tokova i automatizaciju naplate:

- Integracija sa jednim računovodstvenim softverom
- Dashboard sa pregledom novčanih tokova
- Predviđanje datuma plaćanja
- Automatizacija podsetnika za naplatu
- Profili plaćanja klijenata

### 9.2 Roadmapa za buduće faze

#### Faza 2: Napredna analitika (3-4 meseca nakon MVP-a)
- Napredni AI algoritmi za predviđanje
- Unapređena analitika klijenata
- Podrška za više računovodstvenih softvera
- Mobilna/responsive verzija

#### Faza 3: Automatizacija i personalizacija (6 meseci nakon MVP-a)
- Napredna automatizacija procesa naplate
- Personalizovane strategije naplate za različite tipove klijenata
- Integracija sa bankarskim API-jima
- API za integraciju sa drugim sistemima

#### Faza 4: Enterprise funkcionalnosti (9-12 meseci nakon MVP-a)
- Podrška za višestruke valute
- Timska saradnja i role-based pristup
- Napredne simulacije novčanih tokova
- Enterprise integracije i sigurnosne funkcionalnosti

### 9.3 Zaključak

PredictPay predstavlja inovativno rešenje za predviđanje novčanih tokova i optimizaciju naplate za mala i srednja preduzeća. MVP implementacija pruža solidnu osnovu za validaciju proizvoda na tržištu i dalji razvoj prema potrebama korisnika.

Dokumentacija obuhvata sve ključne aspekte tehničke implementacije, od frontend arhitekture do API specifikacije i deployment strategije, pružajući kompletnu tehničku dokumentaciju za razvoj i održavanje sistema.