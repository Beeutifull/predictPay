
### 5.4 Algoritam predikcije

Za MVP, algoritam za predikciju datuma plaćanja može biti baziran na istorijskim podacima o plaćanju klijenta i jednostavnim statističkim metodama.

**Primer implementacije**:
```typescript
export class PaymentPredictionService {
  constructor(private invoiceRepository: InvoiceRepository) {}

  async predictPaymentDate(invoiceId: number): Promise<Date> {
    const invoice = await this.invoiceRepository.getById(invoiceId);
    
    // Dohvatanje prethodnih faktura klijenta
    const clientPaidInvoices = await this.invoiceRepository.getByClientId(
      invoice.clientId,
      { status: 'paid', limit: 10 }
    );
    
    if (clientPaidInvoices.length === 0) {
      // Ako nema istorije plaćanja, pretpostavljamo da će biti plaćeno na datum dospeća
      return new Date(invoice.dueDate);
    }
    
    // Računanje prosečnog dana kašnjenja/ranijeg plaćanja
    let totalDaysDifference = 0;
    
    for (const paidInvoice of clientPaidInvoices) {
      const dueDate = new Date(paidInvoice.dueDate);
      const paymentDate = new Date(paidInvoice.paymentDate);
      
      // Razlika u danima (pozitivna ako je plaćeno nakon roka, negativna ako je plaćeno pre roka)
      const daysDifference = Math.floor(
        (paymentDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      totalDaysDifference += daysDifference;
    }
    
    const averageDaysDifference = Math.round(totalDaysDifference / clientPaidInvoices.length);
    
    // Primena prosečnog kašnjenja na datum dospeća nove fakture
    const predictedDate = new Date(invoice.dueDate);
    predictedDate.setDate(predictedDate.getDate() + averageDaysDifference);
    
    return predictedDate;
  }
  
  async generatePaymentProfile(clientId: number): Promise<any> {
    const clientInvoices = await this.invoiceRepository.getByClientId(clientId);
    const paidInvoices = clientInvoices.filter(inv => inv.status === 'paid');
    
    if (paidInvoices.length === 0) {
      // Nema dovoljno podataka za generisanje profila
      return null;
    }
    
    // Izračunavanje metrika
    let totalDaysDifference = 0;
    let onTimeCount = 0;
    let lateCount = 0;
    
    for (const invoice of paidInvoices) {
      const dueDate = new Date(invoice.dueDate);
      const paymentDate = new Date(invoice.paymentDate);
      const daysDifference = Math.floor(
        (paymentDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      totalDaysDifference += daysDifference;
      
      if (daysDifference <= 0) {
        onTimeCount++;
      } else {
        lateCount++;
      }
    }
    
    // Izračunavanje ukupnog neplaćenog iznosa
    const outstandingInvoices = clientInvoices.filter(
      inv => inv.status !== 'paid'
    );
    const totalOutstanding = outstandingInvoices.reduce(
      (sum, inv) => sum + inv.amount,
      0
    );
    
    // Generisanje profila plaćanja
    return {
      averagePaymentTime: Math.round(totalDaysDifference / paidInvoices.length),
      onTimePaymentRate: onTimeCount / paidInvoices.length,
      latePaymentRate: lateCount / paidInvoices.length,
      totalOutstanding: totalOutstanding
    };
  }
}
```

U budućim verzijama, ovaj algoritam može biti nadograđen korišćenjem naprednih tehnika mašinskog učenja koje bi mogle uzeti u obzir:
1. Sezonska kretanja u plaćanjima
2. Dodatne faktore kao što su veličina fakture, dan u mesecu
3. Finansijsko stanje klijenta
4. Odnos sa klijentom (dugoročni vs. novi klijent)

### 5.5 Integracije sa eksternim sistemima

Backend će morati da implementira integracije sa računovodstvenim softverima za import podataka.

#### 5.5.1 QuickBooks integracija

**Primer implementacije**:
```typescript
import * as OAuthClient from 'intuit-oauth';
import { QuickBooks } from 'node-quickbooks';

export class QuickBooksService {
  private oauthClient: OAuthClient;
  
  constructor(
    private integrationRepository: IntegrationRepository,
    private configService: ConfigService
  ) {
    this.oauthClient = new OAuthClient({
      clientId: this.configService.get('QUICKBOOKS_CLIENT_ID'),
      clientSecret: this.configService.get('QUICKBOOKS_CLIENT_SECRET'),
      environment: this.configService.get('QUICKBOOKS_ENVIRONMENT'),
      redirectUri: this.configService.get('QUICKBOOKS_REDIRECT_URI')
    });
  }
  
  async getAuthorizationUrl(): Promise<string> {
    return this.oauthClient.authorizeUri({
      scope: [OAuthClient.scopes.Accounting],
      state: 'testState'
    });
  }
  
  async handleCallback(url: string, companyId: number): Promise<any> {
    // Izmena URI-ja za callback
    const authResponse = await this.oauthClient.createToken(url);
    const tokens = authResponse.getJson();
    
    // Kreiranje konfiguracije za integraciju
    const integrationConfig = {
      realmId: tokens.realmid,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      tokenType: tokens.token_type,
      expiresIn: tokens.expires_in
    };
    
    // Čuvanje integracije u bazi
    return this.integrationRepository.create({
      type: 'quickbooks',
      status: 'connected',
      config: integrationConfig,
      companyId: companyId
    });
  }
  
  async syncInvoices(integrationId: number): Promise<any> {
    const integration = await this.integrationRepository.getById(integrationId);
    
    if (integration.status !== 'connected') {
      throw new Error('Integration is not connected');
    }
    
    const { config } = integration;
    
    // Refreshovanje tokena ako je potrebno
    // ...
    
    // Kreiranje QuickBooks klijenta
    const qbo = new QuickBooks(
      config.realmId,
      this.configService.get('QUICKBOOKS_CLIENT_ID'),
      this.configService.get('QUICKBOOKS_CLIENT_SECRET'),
      config.accessToken,
      config.refreshToken,
      this.configService.get('QUICKBOOKS_ENVIRONMENT')
    );
    
    // Dohvatanje faktura iz QuickBooks-a
    const invoicesResponse = await qbo.findInvoices();
    
    // Transformacija faktura u interni format
    const invoices = invoicesResponse.QueryResponse.Invoice.map(qbInvoice => ({
      number: qbInvoice.DocNumber,
      amount: qbInvoice.TotalAmt,
      issueDate: qbInvoice.TxnDate,
      dueDate: qbInvoice.DueDate,
      status: this.mapQbStatus(qbInvoice.Balance, qbInvoice.DueDate),
      clientId: this.findOrCreateClient(qbInvoice.CustomerRef),
      companyId: integration.companyId,
      externalId: qbInvoice.Id
    }));
    
    // Čuvanje faktura u bazi
    // ...
    
    // Ažuriranje statusa sinhronizacije
    return this.integrationRepository.update(integrationId, {
      lastSync: new Date(),
      status: 'connected'
    });
  }
  
  private mapQbStatus(balance: number, dueDate: string): string {
    const today = new Date();
    const invoiceDueDate = new Date(dueDate);
    
    if (balance === 0) {
      return 'paid';
    }
    
    if (invoiceDueDate < today) {
      return 'overdue';
    }
    
    return 'sent';
  }
  
  private async findOrCreateClient(customerRef: any): Promise<number> {
    // Implementacija pronalaženja ili kreiranja klijenta
    // ...
    return clientId;
  }
}
```

#### 5.5.2 Xero integracija

Slično QuickBooks integraciji, potrebno je implementirati i integraciju sa Xero platformom koristeći njihov API.

#### 5.5.3 Email servis za slanje podsetnika

```typescript
import * as nodemailer from 'nodemailer';
import * as Handlebars from 'handlebars';

export class EmailService {
  private transporter: nodemailer.Transporter;
  
  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT'),
      secure: this.configService.get('SMTP_SECURE'),
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASSWORD')
      }
    });
  }
  
  async sendReminderEmail(reminder: any): Promise<boolean> {
    const { invoice, template, client } = reminder;
    
    // Kompajliranje šablona sa Handlebars
    const compiledSubject = Handlebars.compile(template.subject);
    const compiledBody = Handlebars.compile(template.body);
    
    // Priprema podataka za šablon
    const templateData = {
      client_name: client.name,
      invoice_number: invoice.number,
      amount: invoice.amount.toFixed(2),
      due_date: new Date(invoice.dueDate).toLocaleDateString(),
      payment_link: `https://predictpay.app/payment/${invoice.id}`
    };
    
    // Priprema email-a
    const mailOptions = {
      from: this.configService.get('EMAIL_FROM'),
      to: client.email,
      subject: compiledSubject(templateData),
      html: compiledBody(templateData)
    };
    
    try {
      // Slanje email-a
      await this.transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error('Failed to send email', error);
      return false;
    }
  }
}
```

## 6. Sigurnost

Implementacija PredictPay-a mora osigurati visok nivo sigurnosti, posebno jer se radi o aplikaciji koja upravlja finansijskim podacima.

### 6.1 Autentifikacija i autorizacija

- Implementirati JWT autentifikaciju sa refresh tokenima
- Sigurno čuvanje lozinki korišćenjem bcrypt hash-a
- Implementirati rate limiting za sprečavanje brute force napada
- Implementirati RBAC (Role-Based Access Control) za različite nivoe pristupa

### 6.2 Zaštita API-ja

- Implementirati HTTPS za sve zahteve
- Implementirati CORS (Cross-Origin Resource Sharing) zaštitu
- Validirati sve ulazne podatke na serveru
- Implementirati CSRF (Cross-Site Request Forgery) zaštitu

### 6.3 Zaštita podataka

- Implementirati enkripciju osetljivih podataka u bazi
- Implementirati audit logging za praćenje pristupa osetljivim podacima
- Redovni backup baze podataka
- Implementirati mehanizme za oporavak od katastrofa

## 7. Test podaci

Za potrebe razvoja i testiranja, potrebno je pripremiti testne podatke koji simuliraju stvarno okruženje.

### 7.1 Test korisnici

- Admin korisnik: admin@example.com / Test123!
- Regularni korisnik: user@example.com / Test123!

### 7.2 Test klijenti

Kreirati nekoliko testnih klijenata sa različitim profilima plaćanja:
- Klijent koji plaća na vreme
- Klijent koji kasni sa plaćanjem
- Klijent sa mešanim ponašanjem
- Novi klijent bez istorije plaćanja

### 7.3 Test fakture

Kreirati fakture sa različitim statusima i datumima:
- Fakture koje su plaćene na vreme
- Fakture koje su plaćene sa zakašnjenjem
- Fakture koje su dospele ali nisu plaćene
- Fakture koje još nisu dospele

## 8. Deployment

### 8.1 Okruženja

- **Razvoj**: Lokalno okruženje developera
- **Testiranje**: Zajedničko okruženje za QA i testiranje
- **Staging**: Predprodukcijsko okruženje
- **Produkcija**: Okruženje za krajnje korisnike

### 8.2 Infrastruktura

- **Frontend**: Deployment na Vercel, Netlify ili AWS S3 + CloudFront
- **Backend**: Deployment na AWS EC2, Heroku ili Digital Ocean
- **Baza podataka**: AWS RDS PostgreSQL ili DigitalOcean Managed Database
- **CI/CD**: GitHub Actions za kontinuiranu integraciju i deployment

### 8.3 Pristup eksternim servisima

Za svako okruženje potrebno je konfigurisati pristup eksternim servisima:
- Kredencijali za QuickBooks/Xero API
- SMTP server za slanje email-ova
- SMS gateway (opciono)

### 8.4 Monitoring i održavanje

- Implementirati logging sa ELK stackom ili sličnim rešenjem
- Implementirati aplikacijski monitoring sa New Relic ili Datadog
- Implementirati automatske alertove za kritične greške
- Redovni backup baze podataka
