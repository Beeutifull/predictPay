import { Request, Response } from 'express';
import * as clientService from '../services/clientService';

/**
 * Get all clients for a company
 */
export async function getClients(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    
    const clients = await clientService.getClients(companyId);
    
    return res.status(200).json(clients);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}

/**
 * Get a specific client by ID
 */
export async function getClientById(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const clientId = parseInt(req.params.id);
    
    if (isNaN(clientId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID klijenta' } });
    }
    
    const client = await clientService.getClientById(clientId, companyId);
    
    return res.status(200).json(client);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Get all invoices for a specific client
 */
export async function getClientInvoices(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const clientId = parseInt(req.params.id);
    
    if (isNaN(clientId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID klijenta' } });
    }
    
    const invoices = await clientService.getClientInvoices(clientId, companyId);
    
    return res.status(200).json(invoices);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Create a new client
 */
export async function createClient(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const { name, email, phone } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: { message: 'Naziv klijenta je obavezan' } });
    }
    
    const client = await clientService.createClient({ name, email, phone }, companyId);
    
    return res.status(201).json(client);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Update an existing client
 */
export async function updateClient(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const clientId = parseInt(req.params.id);
    const { name, email, phone } = req.body;
    
    if (isNaN(clientId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID klijenta' } });
    }
    
    const client = await clientService.updateClient(clientId, { name, email, phone }, companyId);
    
    return res.status(200).json(client);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Delete a client
 */
export async function deleteClient(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const clientId = parseInt(req.params.id);
    
    if (isNaN(clientId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID klijenta' } });
    }
    
    await clientService.deleteClient(clientId, companyId);
    
    return res.status(204).send();
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Update client payment profile
 */
export async function updateClientPaymentProfile(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const clientId = parseInt(req.params.id);
    
    if (isNaN(clientId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID klijenta' } });
    }
    
    const client = await clientService.updateClientPaymentProfile(clientId, companyId);
    
    return res.status(200).json(client);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}