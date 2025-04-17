import { Request, Response } from 'express';
import * as integrationService from '../services/integrationService';

/**
 * Get all integrations for a company
 */
export async function getIntegrations(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    
    const integrations = await integrationService.getIntegrations(companyId);
    
    return res.status(200).json(integrations);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}

/**
 * Get a specific integration by ID
 */
export async function getIntegrationById(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const integrationId = parseInt(req.params.id);
    
    if (isNaN(integrationId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID integracije' } });
    }
    
    const integration = await integrationService.getIntegrationById(integrationId, companyId);
    
    return res.status(200).json(integration);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Create a new integration
 */
export async function createIntegration(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const { type, config } = req.body;
    
    if (!type || !config) {
      return res.status(400).json({ 
        error: { message: 'Tip i konfiguracija su obavezni' } 
      });
    }
    
    const integration = await integrationService.createIntegration({
      type,
      config
    }, companyId);
    
    return res.status(201).json(integration);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Update an existing integration
 */
export async function updateIntegration(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const integrationId = parseInt(req.params.id);
    const { type, config, status } = req.body;
    
    if (isNaN(integrationId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID integracije' } });
    }
    
    const updateData: any = {};
    
    if (type !== undefined) updateData.type = type;
    if (config !== undefined) updateData.config = config;
    if (status !== undefined) updateData.status = status;
    
    const integration = await integrationService.updateIntegration(
      integrationId, 
      updateData, 
      companyId
    );
    
    return res.status(200).json(integration);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Delete an integration
 */
export async function deleteIntegration(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const integrationId = parseInt(req.params.id);
    
    if (isNaN(integrationId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID integracije' } });
    }
    
    await integrationService.deleteIntegration(integrationId, companyId);
    
    return res.status(204).send();
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Sync an integration
 */
export async function syncIntegration(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const integrationId = parseInt(req.params.id);
    
    if (isNaN(integrationId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID integracije' } });
    }
    
    const integration = await integrationService.syncIntegration(integrationId, companyId);
    
    return res.status(200).json(integration);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * OAuth callback for QuickBooks integration
 */
export async function quickbooksCallback(req: Request, res: Response) {
  try {
    // In a real implementation, this would handle QuickBooks OAuth flow
    // For MVP, we'll simulate a successful connection
    
    return res.status(200).json({ message: 'QuickBooks povezivanje uspešno' });
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}