import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface ReminderTemplateData {
  name: string;
  subject: string;
  body: string;
  type: string; // 'email' or 'sms'
  timing: number; // days relative to due date (negative: before, positive: after)
}

export class ReminderService {
  async getTemplates(companyId: number) {
    return prisma.reminderTemplate.findMany({
      where: { companyId },
      orderBy: { name: 'asc' }
    });
  }

  async getTemplateById(id: number, companyId: number) {
    const template = await prisma.reminderTemplate.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!template) {
      throw new Error('Šablon nije pronađen');
    }

    return template;
  }

  async createTemplate(data: ReminderTemplateData, companyId: number) {
    return prisma.reminderTemplate.create({
      data: {
        ...data,
        companyId
      }
    });
  }

  async updateTemplate(id: number, data: Partial<ReminderTemplateData>, companyId: number) {
    // Verify template exists and belongs to company
    const template = await prisma.reminderTemplate.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!template) {
      throw new Error('Šablon nije pronađen');
    }

    return prisma.reminderTemplate.update({
      where: { id },
      data
    });
  }

  async deleteTemplate(id: number, companyId: number) {
    // Verify template exists and belongs to company
    const template = await prisma.reminderTemplate.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!template) {
      throw new Error('Šablon nije pronađen');
    }

    // Check if template has any reminders
    const reminderCount = await prisma.reminder.count({
      where: { templateId: id }
    });

    if (reminderCount > 0) {
      throw new Error('Šablon ima podsetnike i ne može biti obrisan');
    }

    await prisma.reminderTemplate.delete({
      where: { id }
    });

    return { success: true };
  }

  async getReminders(companyId: number) {
    // Get reminders with related invoice and template data
    const reminders = await prisma.reminder.findMany({
      where: {
        invoice: {
          companyId
        }
      },
      include: {
        invoice: {
          select: {
            number: true,
            amount: true,
            dueDate: true,
            clientId: true,
            client: {
              select: {
                name: true
              }
            }
          }
        },
        template: {
          select: {
            name: true,
            type: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return reminders.map(reminder => ({
      id: reminder.id,
      invoiceId: reminder.invoiceId,
      invoiceNumber: reminder.invoice.number,
      clientName: reminder.invoice.client.name,
      templateId: reminder.templateId,
      templateName: reminder.template.name,
      templateType: reminder.template.type,
      sentAt: reminder.sentAt,
      status: reminder.status
    }));
  }

  async sendReminder(invoiceId: number, templateId: number, companyId: number) {
    // Verify invoice exists and belongs to company
    const invoice = await prisma.invoice.findFirst({
      where: { 
        id: invoiceId,
        companyId 
      },
      include: {
        client: true
      }
    });

    if (!invoice) {
      throw new Error('Faktura nije pronađena');
    }

    // Verify template exists and belongs to company
    const template = await prisma.reminderTemplate.findFirst({
      where: { 
        id: templateId,
        companyId 
      }
    });

    if (!template) {
      throw new Error('Šablon nije pronađen');
    }

    // Create reminder record
    const reminder = await prisma.reminder.create({
      data: {
        invoiceId,
        templateId,
        status: 'scheduled'
      }
    });

    // Process template with invoice data
    const processedSubject = this.processTemplate(template.subject, invoice);
    const processedBody = this.processTemplate(template.body, invoice);

    // In a real implementation, we would now send the email or SMS
    // For MVP, we'll simulate sending
    
    // Update reminder as sent
    const updatedReminder = await prisma.reminder.update({
      where: { id: reminder.id },
      data: {
        sentAt: new Date(),
        status: 'sent'
      },
      include: {
        invoice: {
          select: {
            number: true,
            client: {
              select: {
                name: true
              }
            }
          }
        },
        template: {
          select: {
            name: true,
            type: true
          }
        }
      }
    });

    return {
      id: updatedReminder.id,
      invoiceId: updatedReminder.invoiceId,
      invoiceNumber: updatedReminder.invoice.number,
      clientName: updatedReminder.invoice.client.name,
      templateId: updatedReminder.templateId,
      templateName: updatedReminder.template.name,
      templateType: updatedReminder.template.type,
      sentAt: updatedReminder.sentAt,
      status: updatedReminder.status
    };
  }

  // Schedule automatic reminders for all invoices based on template timing
  async scheduleReminders(companyId: number) {
    // Get all templates for this company
    const templates = await prisma.reminderTemplate.findMany({
      where: { companyId }
    });

    // Get all active invoices
    const invoices = await prisma.invoice.findMany({
      where: {
        companyId,
        status: { in: ['sent', 'overdue'] }
      }
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const scheduledReminders = [];

    // For each template, find invoices that match the timing
    for (const template of templates) {
      for (const invoice of invoices) {
        const dueDate = new Date(invoice.dueDate);
        dueDate.setHours(0, 0, 0, 0);

        // Calculate the date when the reminder should be sent
        const reminderDate = new Date(dueDate);
        reminderDate.setDate(reminderDate.getDate() + template.timing);

        // If today is the day to send reminder
        if (
          reminderDate.getFullYear() === today.getFullYear() &&
          reminderDate.getMonth() === today.getMonth() &&
          reminderDate.getDate() === today.getDate()
        ) {
          // Check if a reminder has already been sent for this invoice and template
          const existingReminder = await prisma.reminder.findFirst({
            where: {
              invoiceId: invoice.id,
              templateId: template.id
            }
          });

          // If no reminder exists, create and send one
          if (!existingReminder) {
            const sentReminder = await this.sendReminder(invoice.id, template.id, companyId);
            scheduledReminders.push(sentReminder);
          }
        }
      }
    }

    return scheduledReminders;
  }

  // Helper method to replace placeholders in template with actual data
  private processTemplate(template: string, invoice: any): string {
    return template
      .replace(/{client_name}/g, invoice.client.name)
      .replace(/{invoice_number}/g, invoice.number)
      .replace(/{invoice_amount}/g, invoice.amount.toFixed(2))
      .replace(/{due_date}/g, new Date(invoice.dueDate).toLocaleDateString())
      .replace(/{issue_date}/g, new Date(invoice.issueDate).toLocaleDateString())
      .replace(/{days_overdue}/g, this.calculateDaysOverdue(invoice.dueDate).toString());
  }

  // Helper method to calculate days overdue
  private calculateDaysOverdue(dueDate: Date): number {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = today.getTime() - due.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }
}

export const reminderService = new ReminderService();
