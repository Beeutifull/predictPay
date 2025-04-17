import { Request, Response } from 'express';
import * as reminderService from '../services/reminderService';

/**
 * Get all reminder templates for a company
 */
export async function getTemplates(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    
    const templates = await reminderService.getTemplates(companyId);
    
    return res.status(200).json(templates);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}

/**
 * Get a specific reminder template by ID
 */
export async function getTemplateById(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const templateId = parseInt(req.params.id);
    
    if (isNaN(templateId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID šablona' } });
    }
    
    const template = await reminderService.getTemplateById(templateId, companyId);
    
    return res.status(200).json(template);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Create a new reminder template
 */
export async function createTemplate(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const { name, subject, body, type, timing } = req.body;
    
    if (!name || !subject || !body || !type || timing === undefined) {
      return res.status(400).json({ 
        error: { message: 'Naziv, naslov, sadržaj, tip i vreme su obavezni' } 
      });
    }
    
    const template = await reminderService.createTemplate({
      name,
      subject,
      body,
      type,
      timing: parseInt(timing)
    }, companyId);
    
    return res.status(201).json(template);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Update an existing reminder template
 */
export async function updateTemplate(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const templateId = parseInt(req.params.id);
    const { name, subject, body, type, timing } = req.body;
    
    if (isNaN(templateId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID šablona' } });
    }
    
    const updateData: any = {};
    
    if (name !== undefined) updateData.name = name;
    if (subject !== undefined) updateData.subject = subject;
    if (body !== undefined) updateData.body = body;
    if (type !== undefined) updateData.type = type;
    if (timing !== undefined) updateData.timing = parseInt(timing);
    
    const template = await reminderService.updateTemplate(templateId, updateData, companyId);
    
    return res.status(200).json(template);
  } catch (error) {
    const err = error as Error;
    return res.status(404).json({ error: { message: err.message } });
  }
}

/**
 * Delete a reminder template
 */
export async function deleteTemplate(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const templateId = parseInt(req.params.id);
    
    if (isNaN(templateId)) {
      return res.status(400).json({ error: { message: 'Neispravan ID šablona' } });
    }
    
    await reminderService.deleteTemplate(templateId, companyId);
    
    return res.status(204).send();
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Get all reminders for a company
 */
export async function getReminders(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    
    const reminders = await reminderService.getReminders(companyId);
    
    return res.status(200).json(reminders);
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}

/**
 * Send a reminder for an invoice
 */
export async function sendReminder(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    const { invoiceId, templateId } = req.body;
    
    if (!invoiceId || !templateId) {
      return res.status(400).json({ 
        error: { message: 'ID fakture i ID šablona su obavezni' } 
      });
    }
    
    const reminder = await reminderService.sendReminder(
      parseInt(invoiceId), 
      parseInt(templateId), 
      companyId
    );
    
    return res.status(200).json(reminder);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Schedule automatic reminders for today
 */
export async function scheduleReminders(req: Request, res: Response) {
  try {
    const companyId = req.user!.companyId;
    
    const scheduledReminders = await reminderService.scheduleReminders(companyId);
    
    return res.status(200).json({
      scheduled: scheduledReminders.length,
      reminders: scheduledReminders
    });
  } catch (error) {
    const err = error as Error;
    return res.status(500).json({ error: { message: err.message } });
  }
}