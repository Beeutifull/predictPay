import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface ClientData {
  name: string;
  email?: string;
  phone?: string;
}

export class ClientService {
  async getClients(companyId: number) {
    return prisma.client.findMany({
      where: { companyId },
      orderBy: { name: 'asc' }
    });
  }

  async getClientById(id: number, companyId: number) {
    const client = await prisma.client.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!client) {
      throw new Error('Klijent nije pronađen');
    }

    return client;
  }

  async getClientInvoices(clientId: number, companyId: number) {
    // First verify the client belongs to this company
    const client = await prisma.client.findFirst({
      where: { 
        id: clientId,
        companyId 
      }
    });

    if (!client) {
      throw new Error('Klijent nije pronađen');
    }

    // Get client invoices
    return prisma.invoice.findMany({
      where: { clientId },
      orderBy: { dueDate: 'desc' }
    });
  }

  async createClient(data: ClientData, companyId: number) {
    return prisma.client.create({
      data: {
        ...data,
        companyId
      }
    });
  }

  async updateClient(id: number, data: Partial<ClientData>, companyId: number) {
    // Verify client exists and belongs to company
    const client = await prisma.client.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!client) {
      throw new Error('Klijent nije pronađen');
    }

    return prisma.client.update({
      where: { id },
      data
    });
  }

  async deleteClient(id: number, companyId: number) {
    // Verify client exists and belongs to company
    const client = await prisma.client.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!client) {
      throw new Error('Klijent nije pronađen');
    }

    // Check if client has any invoices
    const invoiceCount = await prisma.invoice.count({
      where: { clientId: id }
    });

    if (invoiceCount > 0) {
      throw new Error('Klijent ima fakture i ne može biti obrisan');
    }

    await prisma.client.delete({
      where: { id }
    });

    return { success: true };
  }

  async updateClientPaymentProfile(clientId: number, companyId: number) {
    // Verify client exists and belongs to company
    const client = await prisma.client.findFirst({
      where: { 
        id: clientId,
        companyId 
      }
    });

    if (!client) {
      throw new Error('Klijent nije pronađen');
    }

    // Get all paid invoices for this client
    const paidInvoices = await prisma.invoice.findMany({
      where: {
        clientId,
        status: 'paid',
        paymentDate: { not: null }
      }
    });

    if (paidInvoices.length === 0) {
      // No paid invoices, can't calculate payment profile
      return client;
    }

    let totalPaymentTime = 0;
    let onTimeCount = 0;
    let lateCount = 0;

    paidInvoices.forEach(invoice => {
      const dueDate = new Date(invoice.dueDate);
      const paymentDate = new Date(invoice.paymentDate!);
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

    // Get outstanding invoices for this client
    const outstandingInvoices = await prisma.invoice.findMany({
      where: {
        clientId,
        status: { in: ['sent', 'overdue'] }
      }
    });

    let totalOutstanding = 0;
    outstandingInvoices.forEach(invoice => {
      totalOutstanding += invoice.amount;
    });

    // Update client with payment profile
    const updatedClient = await prisma.client.update({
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

    return updatedClient;
  }
}

export const clientService = new ClientService();
