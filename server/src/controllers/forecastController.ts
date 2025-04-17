import { Request, Response } from 'express';
import * as forecastService from '../services/forecastService';

/**
 * Get cashflow forecast for a specified number of days
 */
export async function getCashflowForecast(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    // Default to 30 days if not specified
    const days = req.query.days ? parseInt(req.query.days as string) : 30;
    
    if (isNaN(days) || days <= 0 || days > 365) {
      return res.status(400).json({ 
        error: { message: 'Broj dana mora biti pozitivan broj manji od 365' } 
      });
    }
    
    const forecast = await forecastService.getCashflowForecast(companyId, days);
    
    return res.status(200).json(forecast);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}