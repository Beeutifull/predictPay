import { Router } from 'express';
import * as clientController from '../controllers/clientController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All client routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/clients
 * @desc    Get all clients for a company
 * @access  Private
 */
router.get('/', clientController.getClients);

/**
 * @route   GET /api/clients/:id
 * @desc    Get a specific client by ID
 * @access  Private
 */
router.get('/:id', clientController.getClientById);

/**
 * @route   GET /api/clients/:id/invoices
 * @desc    Get all invoices for a specific client
 * @access  Private
 */
router.get('/:id/invoices', clientController.getClientInvoices);

/**
 * @route   POST /api/clients
 * @desc    Create a new client
 * @access  Private
 */
router.post('/', clientController.createClient);

/**
 * @route   PUT /api/clients/:id
 * @desc    Update an existing client
 * @access  Private
 */
router.put('/:id', clientController.updateClient);

/**
 * @route   DELETE /api/clients/:id
 * @desc    Delete a client
 * @access  Private
 */
router.delete('/:id', clientController.deleteClient);

/**
 * @route   POST /api/clients/:id/update-payment-profile
 * @desc    Update client payment profile
 * @access  Private
 */
router.post('/:id/update-payment-profile', clientController.updateClientPaymentProfile);

export { router as clientRoutes };
