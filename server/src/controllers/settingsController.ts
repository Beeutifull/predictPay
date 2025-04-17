import { Request, Response } from 'express';
import * as settingsService from '../services/settingsService';

/**
 * Get settings for a company
 */
export async function getSettings(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    
    const settings = await settingsService.getSettings(companyId);
    
    return res.status(200).json(settings);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}

/**
 * Update settings for a company
 */
export async function updateSettings(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const { notificationEmail, timezone, preferences } = req.body;
    
    const updatedSettings = await settingsService.updateSettings(companyId, {
      notificationEmail,
      timezone,
      preferences
    });
    
    return res.status(200).json(updatedSettings);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}