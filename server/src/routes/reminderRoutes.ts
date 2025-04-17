import { Router } from 'express';
import * as reminderController from '../controllers/reminderController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All reminder routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/reminders/templates
 * @desc    Get all reminder templates
 * @access  Private
 */
router.get('/templates', reminderController.getTemplates);

/**
 * @route   GET /api/reminders/templates/:id
 * @desc    Get a specific reminder template by ID
 * @access  Private
 */
router.get('/templates/:id', reminderController.getTemplateById);

/**
 * @route   POST /api/reminders/templates
 * @desc    Create a new reminder template
 * @access  Private
 */
router.post('/templates', reminderController.createTemplate);

/**
 * @route   PUT /api/reminders/templates/:id
 * @desc    Update an existing reminder template
 * @access  Private
 */
router.put('/templates/:id', reminderController.updateTemplate);

/**
 * @route   DELETE /api/reminders/templates/:id
 * @desc    Delete a reminder template
 * @access  Private
 */
router.delete('/templates/:id', reminderController.deleteTemplate);

/**
 * @route   GET /api/reminders
 * @desc    Get all reminders
 * @access  Private
 */
router.get('/', reminderController.getReminders);

/**
 * @route   POST /api/reminders/send
 * @desc    Send a reminder for an invoice
 * @access  Private
 */
router.post('/send', reminderController.sendReminder);

/**
 * @route   POST /api/reminders/schedule
 * @desc    Schedule automatic reminders for today
 * @access  Private
 */
router.post('/schedule', reminderController.scheduleReminders);

export { router as reminderRoutes };
