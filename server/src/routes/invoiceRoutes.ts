import { Router } from 'express';
import * as invoiceController from '../controllers/invoiceController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All invoice routes require authentication
router.use(authMiddleware);

/**
 * @route   GET /api/invoices
 * @desc    Get all invoices with filtering options
 * @access  Private
 */
router.get('/', invoiceController.getInvoices);

/**
 * @route   GET /api/invoices/stats
 * @desc    Get invoice statistics
 * @access  Private
 */
router.get('/stats', invoiceController.getInvoiceStats);

/**
 * @route   GET /api/invoices/:id
 * @desc    Get invoice by ID
 * @access  Private
 */
router.get('/:id', invoiceController.getInvoiceById);

/**
 * @route   POST /api/invoices
 * @desc    Create a new invoice
 * @access  Private
 */
router.post('/', invoiceController.createInvoice);

/**
 * @route   PUT /api/invoices/:id
 * @desc    Update an existing invoice
 * @access  Private
 */
router.put('/:id', invoiceController.updateInvoice);

/**
 * @route   DELETE /api/invoices/:id
 * @desc    Delete an invoice
 * @access  Private
 */
router.delete('/:id', invoiceController.deleteInvoice);

export { router as invoiceRoutes };
