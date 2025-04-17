import { Router } from 'express';
import * as integrationController from '../controllers/integrationController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Most integration routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/integrations
 * @desc    Get all integrations for a company
 * @access  Private
 */
router.get('/', integrationController.getIntegrations);

/**
 * @route   GET /api/integrations/:id
 * @desc    Get a specific integration by ID
 * @access  Private
 */
router.get('/:id', integrationController.getIntegrationById);

/**
 * @route   POST /api/integrations
 * @desc    Create a new integration
 * @access  Private
 */
router.post('/', integrationController.createIntegration);

/**
 * @route   PUT /api/integrations/:id
 * @desc    Update an existing integration
 * @access  Private
 */
router.put('/:id', integrationController.updateIntegration);

/**
 * @route   DELETE /api/integrations/:id
 * @desc    Delete an integration
 * @access  Private
 */
router.delete('/:id', integrationController.deleteIntegration);

/**
 * @route   POST /api/integrations/:id/sync
 * @desc    Sync an integration
 * @access  Private
 */
router.post('/:id/sync', integrationController.syncIntegration);

// OAuth callbacks don't require authentication
router.use('/quickbooks/callback', (req, res, next) => next());

/**
 * @route   GET /api/integrations/quickbooks/callback
 * @desc    OAuth callback for QuickBooks integration
 * @access  Public
 */
router.get('/quickbooks/callback', integrationController.quickbooksCallback);

export { router as integrationRoutes };
