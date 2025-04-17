import { Request, Response } from 'express';
import * as invoiceService from '../services/invoiceService';

/**
 * Get all invoices with filtering options
 */
export async function getInvoices(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    
    // Parse query parameters
    const filters = {
      status: req.query.status as string,
      clientId: req.query.clientId ? parseInt(req.query.clientId as string) : undefined,
      dateFrom: req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined,
      dateTo: req.query.dateTo ? new Date(req.query.dateTo as string) : undefined,
      minAmount: req.query.minAmount ? parseFloat(req.query.minAmount as string) : undefined,
      maxAmount: req.query.maxAmount ? parseFloat(req.query.maxAmount as string) : undefined,
      sort: req.query._sort as string,
      order: req.query._order as 'asc' | 'desc',
      limit: req.query._limit ? parseInt(req.query._limit as string) : undefined
    };
    
    const invoices = await invoiceService.getInvoices(companyId, filters);
    
    return res.status(200).json(invoices);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}

/**
 * Get invoice by ID
 */
export async function getInvoiceById(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const invoiceId = parseInt(req.params.id);
    
    if (isNaN(invoiceId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID fakture' } });
    }
    
    const invoice = await invoiceService.getInvoiceById(invoiceId, companyId);
    
    return res.status(200).json(invoice);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Create a new invoice
 */
export async function createInvoice(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const { number, amount, issueDate, dueDate, status, clientId, paymentDate, externalId } = req.body;
    
    if (!number || !amount || !issueDate || !dueDate || !status || !clientId) {
      return res.status(400).json({ 
        error: { message: 'Broj fakture, iznos, datum izdavanja, datum dospeća, status i ID klijenta su obavezni' } 
      });
    }
    
    const invoice = await invoiceService.createInvoice({
      number,
      amount,
      issueDate: new Date(issueDate),
      dueDate: new Date(dueDate),
      status,
      clientId,
      paymentDate: paymentDate ? new Date(paymentDate) : undefined,
      externalId
    }, companyId);
    
    return res.status(201).json(invoice);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Update an existing invoice
 */
export async function updateInvoice(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const invoiceId = parseInt(req.params.id);
    const { number, amount, issueDate, dueDate, status, clientId, paymentDate, externalId } = req.body;
    
    if (isNaN(invoiceId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID fakture' } });
    }
    
    const updateData: any = {};
    
    if (number !== undefined) updateData.number = number;
    if (amount !== undefined) updateData.amount = amount;
    if (issueDate !== undefined) updateData.issueDate = new Date(issueDate);
    if (dueDate !== undefined) updateData.dueDate = new Date(dueDate);
    if (status !== undefined) updateData.status = status;
    if (clientId !== undefined) updateData.clientId = clientId;
    if (paymentDate !== undefined) updateData.paymentDate = paymentDate ? new Date(paymentDate) : null;
    if (externalId !== undefined) updateData.externalId = externalId;
    
    const invoice = await invoiceService.updateInvoice(invoiceId, updateData, companyId);
    
    return res.status(200).json(invoice);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Delete an invoice
 */
export async function deleteInvoice(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const invoiceId = parseInt(req.params.id);
    
    if (isNaN(invoiceId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID fakture' } });
    }
    
    await invoiceService.deleteInvoice(invoiceId, companyId);
    
    return res.status(204).send();
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Get invoice statistics
 */
export async function getInvoiceStats(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    
    const stats = await invoiceService.getInvoiceStats(companyId);
    
    return res.status(200).json(stats);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}
