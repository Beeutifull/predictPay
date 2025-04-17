import { Router } from 'express';
import * as forecastController from '../controllers/forecastController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All forecast routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/forecast/cashflow
 * @desc    Get cashflow forecast for a specified number of days
 * @access  Private
 */
router.get('/cashflow', forecastController.getCashflowForecast);

export { router as forecastRoutes };
