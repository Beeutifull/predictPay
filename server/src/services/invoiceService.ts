import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface InvoiceData {
  number: string;
  amount: number;
  issueDate: Date;
  dueDate: Date;
  status: string;
  clientId: number;
  paymentDate?: Date | null;
  externalId?: string;
}

export interface InvoiceFilters {
  status?: string;
  clientId?: number;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  limit?: number;
}

/**
 * Get all invoices with filtering options
 */
export async function getInvoices(companyId: number, filters: InvoiceFilters = {}) {
  const { 
    status, 
    clientId, 
    dateFrom, 
    dateTo, 
    minAmount, 
    maxAmount,
    sort = 'dueDate',
    order = 'desc',
    limit
  } = filters;

  // Build where clause
  const where: any = { companyId };

  if (status) {
    where.status = status;
  }

  if (clientId) {
    where.clientId = clientId;
  }

  if (dateFrom || dateTo) {
    where.dueDate = {};
    
    if (dateFrom) {
      where.dueDate.gte = dateFrom;
    }
    
    if (dateTo) {
      where.dueDate.lte = dateTo;
    }
  }

  if (minAmount || maxAmount) {
    where.amount = {};
    
    if (minAmount) {
      where.amount.gte = minAmount;
    }
    
    if (maxAmount) {
      where.amount.lte = maxAmount;
    }
  }

  // Get invoices with client info
  const invoices = await prisma.invoice.findMany({
    where,
    include: {
      client: {
        select: {
          name: true
        }
      }
    },
    orderBy: {
      [sort]: order
    },
    ...(limit && { take: limit })
  });

  // Format response to match expected API format
  return invoices.map(invoice => ({
    id: invoice.id,
    number: invoice.number,
    amount: invoice.amount,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    paymentDate: invoice.paymentDate,
    status: invoice.status,
    clientId: invoice.clientId,
    clientName: invoice.client.name,
    predictedPaymentDate: invoice.predictedPaymentDate
  }));
}

/**
 * Get invoice by ID
 */
export async function getInvoiceById(id: number, companyId: number) {
  const invoice = await prisma.invoice.findFirst({
    where: { 
      id,
      companyId 
    },
    include: {
      client: {
        select: {
          name: true,
          email: true,
          phone: true
        }
      }
    }
  });

  if (!invoice) {
    throw new Error('Faktura nije pronađena');
  }

  return {
    id: invoice.id,
    number: invoice.number,
    amount: invoice.amount,
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    paymentDate: invoice.paymentDate,
    status: invoice.status,
    clientId: invoice.clientId,
    clientName: invoice.client.name,
    clientEmail: invoice.client.email,
    clientPhone: invoice.client.phone,
    predictedPaymentDate: invoice.predictedPaymentDate
  };
}

/**
 * Predict payment date for an invoice
 */
export async function predictPaymentDate(invoiceId: number): Promise<Date> {
  // Get invoice with client
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { client: true }
  });

  if (!invoice) {
    throw new Error('Faktura nije pronađena');
  }

  // For MVP, use a simple approach based on historical data
  const pastInvoices = await prisma.invoice.findMany({
    where: {
      clientId: invoice.clientId,
      status: 'paid',
      paymentDate: { not: null }
    },
    orderBy: { dueDate: 'desc' },
    take: 5
  });

  if (pastInvoices.length === 0) {
    // If no historical data, assume payment on due date
    return invoice.dueDate;
  }

  // Calculate average days difference between due date and payment date
  let totalDaysDifference = 0;

  pastInvoices.forEach(pastInvoice => {
    const dueDate = new Date(pastInvoice.dueDate);
    const paymentDate = new Date(pastInvoice.paymentDate!);
    const daysDifference = Math.floor((paymentDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
    totalDaysDifference += daysDifference;
  });

  const averageDaysDifference = totalDaysDifference / pastInvoices.length;

  // Apply average difference to current invoice
  const predictedDate = new Date(invoice.dueDate);
  predictedDate.setDate(predictedDate.getDate() + Math.round(averageDaysDifference));

  return predictedDate;
}

/**
 * Create a new invoice
 */
export async function createInvoice(data: InvoiceData, companyId: number) {
  // Verify client exists and belongs to company
  const client = await prisma.client.findFirst({
    where: { 
      id: data.clientId,
      companyId 
    }
  });

  if (!client) {
    throw new Error('Klijent nije pronađen');
  }

  // Create invoice
  const invoice = await prisma.invoice.create({
    data: {
      ...data,
      companyId
    },
    include: {
      client: {
        select: {
          name: true
        }
      }
    }
  });

  // Predict payment date
  const predictedDate = await predictPaymentDate(invoice.id);
  
  // Update invoice with predicted payment date
  const updatedInvoice = await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      predictedPaymentDate: predictedDate
    },
    include: {
      client: {
        select: {
          name: true
        }
      }
    }
  });

  return {
    id: updatedInvoice.id,
    number: updatedInvoice.number,
    amount: updatedInvoice.amount,
    issueDate: updatedInvoice.issueDate,
    dueDate: updatedInvoice.dueDate,
    paymentDate: updatedInvoice.paymentDate,
    status: updatedInvoice.status,
    clientId: updatedInvoice.clientId,
    clientName: updatedInvoice.client.name,
    predictedPaymentDate: updatedInvoice.predictedPaymentDate
  };
}

/**
 * Update an existing invoice
 */
export async function updateInvoice(id: number, data: Partial<InvoiceData>, companyId: number) {
  // Verify invoice exists and belongs to company
  const invoice = await prisma.invoice.findFirst({
    where: { 
      id,
      companyId 
    }
  });

  if (!invoice) {
    throw new Error('Faktura nije pronađena');
  }

  // If clientId is provided, verify client exists and belongs to company
  if (data.clientId) {
    const client = await prisma.client.findFirst({
      where: { 
        id: data.clientId,
        companyId 
      }
    });

    if (!client) {
      throw new Error('Klijent nije pronađen');
    }
  }

  // If status is changed to 'paid' and paymentDate is not provided, set it to now
  if (data.status === 'paid' && !data.paymentDate && invoice.status !== 'paid') {
    data.paymentDate = new Date();
  }

  // Update invoice
  const updatedInvoice = await prisma.invoice.update({
    where: { id },
    data,
    include: {
      client: {
        select: {
          name: true
        }
      }
    }
  });

  // If payment status changed, update client payment profile
  if (data.status === 'paid' && invoice.status !== 'paid') {
    await prisma.client.update({
      where: { id: updatedInvoice.clientId },
      data: {
        paymentProfile: {
          // This will be calculated by the clientService
        }
      }
    });
  }

  return {
    id: updatedInvoice.id,
    number: updatedInvoice.number,
    amount: updatedInvoice.amount,
    issueDate: updatedInvoice.issueDate,
    dueDate: updatedInvoice.dueDate,
    paymentDate: updatedInvoice.paymentDate,
    status: updatedInvoice.status,
    clientId: updatedInvoice.clientId,
    clientName: updatedInvoice.client.name,
    predictedPaymentDate: updatedInvoice.predictedPaymentDate
  };
}

/**
 * Delete an invoice
 */
export async function deleteInvoice(id: number, companyId: number) {
  // Verify invoice exists and belongs to company
  const invoice = await prisma.invoice.findFirst({
    where: { 
      id,
      companyId 
    }
  });

  if (!invoice) {
    throw new Error('Faktura nije pronađena');
  }

  // Check if invoice has any reminders
  const reminderCount = await prisma.reminder.count({
    where: { invoiceId: id }
  });

  if (reminderCount > 0) {
    // Delete associated reminders first
    await prisma.reminder.deleteMany({
      where: { invoiceId: id }
    });
  }

  await prisma.invoice.delete({
    where: { id }
  });

  return { success: true };
}

/**
 * Get invoice statistics
 */
export async function getInvoiceStats(companyId: number) {
  // Get total outstanding amount
  const outstandingInvoices = await prisma.invoice.findMany({
    where: {
      companyId,
      status: { in: ['sent', 'overdue'] }
    },
    select: {
      amount: true
    }
  });

  const totalOutstanding = outstandingInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  // Get count of invoices by status
  const statusCounts = await prisma.invoice.groupBy({
    by: ['status'],
    where: { companyId },
    _count: true
  });

  // Format status counts
  const statusCountsFormatted = statusCounts.reduce((result: Record<string, number>, item) => {
    result[item.status] = item._count;
    return result;
  }, {});

  // Get overdue invoices
  const overdueInvoices = await prisma.invoice.findMany({
    where: {
      companyId,
      status: 'overdue'
    },
    orderBy: {
      dueDate: 'asc'
    },
    take: 5,
    include: {
      client: {
        select: {
          name: true
        }
      }
    }
  });

  return {
    totalOutstanding,
    statusCounts: statusCountsFormatted,
    recentOverdue: overdueInvoices.map(invoice => ({
      id: invoice.id,
      number: invoice.number,
      amount: invoice.amount,
      dueDate: invoice.dueDate,
      clientName: invoice.client.name,
      daysOverdue: Math.floor((new Date().getTime() - new Date(invoice.dueDate).getTime()) / (1000 * 60 * 60 * 24))
    }))
  };
}