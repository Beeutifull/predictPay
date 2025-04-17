import { Router } from 'express';
import * as settingsController from '../controllers/settingsController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All settings routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/settings
 * @desc    Get settings for a company
 * @access  Private
 */
router.get('/', settingsController.getSettings);

/**
 * @route   PUT /api/settings
 * @desc    Update settings for a company
 * @access  Private
 */
router.put('/', settingsController.updateSettings);

export { router as settingsRoutes };
