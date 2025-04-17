import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Create a demo company
  const company = await prisma.company.create({
    data: {
      name: 'Demo Kompanija'
    }
  });

  console.log('Created company:', company);

  // Create a demo user
  const hashedPassword = await hashPassword('demo123');
  const user = await prisma.user.create({
    data: {
      email: 'demo@predictpay.com',
      password: hashedPassword,
      firstName: 'Demo',
      lastName: 'Korisnik',
      companyId: company.id
    }
  });

  console.log('Created user:', user);

  // Create settings
  const settings = await prisma.settings.create({
    data: {
      companyId: company.id,
      notificationEmail: 'obaveštenja@demopreduzeće.com',
      timezone: 'Europe/Belgrade',
      preferences: {
        emailNotifications: true,
        defaultReminderDays: 3
      }
    }
  });

  console.log('Created settings:', settings);

  // Create sample clients
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        name: 'Klijent A',
        email: 'kontakt@klijenta.com',
        phone: '+381 11 123 4567',
        companyId: company.id,
        paymentProfile: {
          averagePaymentTime: 3,
          onTimePaymentRate: 0.90,
          latePaymentRate: 0.10,
          totalOutstanding: 5000.00
        }
      }
    }),
    prisma.client.create({
      data: {
        name: 'Klijent B',
        email: 'kontakt@klijentb.com',
        phone: '+381 11 987 6543',
        companyId: company.id,
        paymentProfile: {
          averagePaymentTime: 10,
          onTimePaymentRate: 0.60,
          latePaymentRate: 0.40,
          totalOutstanding: 8000.00
        }
      }
    }),
    prisma.client.create({
      data: {
        name: 'Klijent C',
        email: 'kontakt@klijentc.com',
        phone: '+381 11 456 7890',
        companyId: company.id,
        paymentProfile: {
          averagePaymentTime: -2, // plaća pre roka
          onTimePaymentRate: 1.00,
          latePaymentRate: 0.00,
          totalOutstanding: 0.00
        }
      }
    })
  ]);

  console.log('Created clients:', clients);

  // Create sample invoices
  const today = new Date();
  const pastDate = new Date(today);
  pastDate.setDate(pastDate.getDate() - 30);
  
  const dueDate1 = new Date(today);
  dueDate1.setDate(dueDate1.getDate() + 15);
  
  const dueDate2 = new Date(today);
  dueDate2.setDate(dueDate2.getDate() + 30);
  
  const pastDueDate = new Date(today);
  pastDueDate.setDate(pastDueDate.getDate() - 5);

  const invoices = await Promise.all([
    prisma.invoice.create({
      data: {
        number: 'INV-2023-001',
        amount: 1500.00,
        issueDate: pastDate,
        dueDate: dueDate1,
        status: 'sent',
        clientId: clients[0].id,
        companyId: company.id,
        predictedPaymentDate: dueDate1
      }
    }),
    prisma.invoice.create({
      data: {
        number: 'INV-2023-002',
        amount: 3000.00,
        issueDate: pastDate,
        dueDate: dueDate2,
        status: 'sent',
        clientId: clients[1].id,
        companyId: company.id,
        predictedPaymentDate: dueDate2
      }
    }),
    prisma.invoice.create({
      data: {
        number: 'INV-2023-003',
        amount: 2500.00,
        issueDate: new Date(pastDate.getTime() - 15 * 24 * 60 * 60 * 1000),
        dueDate: pastDueDate,
        status: 'overdue',
        clientId: clients[1].id,
        companyId: company.id,
        predictedPaymentDate: pastDueDate
      }
    }),
    prisma.invoice.create({
      data: {
        number: 'INV-2023-004',
        amount: 1800.00,
        issueDate: new Date(pastDate.getTime() - 20 * 24 * 60 * 60 * 1000),
        dueDate: new Date(pastDate.getTime() - 5 * 24 * 60 * 60 * 1000),
        paymentDate: new Date(pastDate.getTime() - 7 * 24 * 60 * 60 * 1000),
        status: 'paid',
        clientId: clients[2].id,
        companyId: company.id,
        predictedPaymentDate: new Date(pastDate.getTime() - 7 * 24 * 60 * 60 * 1000)
      }
    })
  ]);

  console.log('Created invoices:', invoices);

  // Create sample reminder templates
  const reminderTemplates = await Promise.all([
    prisma.reminderTemplate.create({
      data: {
        name: 'Podsetnik pre dospeća',
        subject: 'Podsetnik: Faktura {invoice_number} dospeva uskoro',
        body: 'Poštovani {client_name},\n\nŽelimo da vas podsetimo da faktura {invoice_number} na iznos od {invoice_amount} EUR dospeva za plaćanje {due_date}.\n\nS poštovanjem,\nVaš PredictPay',
        type: 'email',
        timing: -3, // 3 dana pre dospeća
        companyId: company.id
      }
    }),
    prisma.reminderTemplate.create({
      data: {
        name: 'Podsetnik na dan dospeća',
        subject: 'Podsetnik: Faktura {invoice_number} dospeva danas',
        body: 'Poštovani {client_name},\n\nŽelimo da vas podsetimo da faktura {invoice_number} na iznos od {invoice_amount} EUR dospeva za plaćanje danas.\n\nS poštovanjem,\nVaš PredictPay',
        type: 'email',
        timing: 0, // na dan dospeća
        companyId: company.id
      }
    }),
    prisma.reminderTemplate.create({
      data: {
        name: 'Podsetnik nakon dospeća',
        subject: 'Važno: Faktura {invoice_number} je dospela',
        body: 'Poštovani {client_name},\n\nObaveštavamo vas da je faktura {invoice_number} na iznos od {invoice_amount} EUR dospela za plaćanje pre {days_overdue} dana.\n\nMolimo vas da izmirite svoje obaveze u najkraćem roku.\n\nS poštovanjem,\nVaš PredictPay',
        type: 'email',
        timing: 1, // 1 dan nakon dospeća
        companyId: company.id
      }
    })
  ]);

  console.log('Created reminder templates:', reminderTemplates);

  // Create sample reminders
  const reminders = await Promise.all([
    prisma.reminder.create({
      data: {
        invoiceId: invoices[0].id,
        templateId: reminderTemplates[0].id,
        sentAt: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
        status: 'sent'
      }
    }),
    prisma.reminder.create({
      data: {
        invoiceId: invoices[2].id,
        templateId: reminderTemplates[2].id,
        sentAt: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000),
        status: 'sent'
      }
    })
  ]);

  console.log('Created reminders:', reminders);

  console.log('Seed completed successfully');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
