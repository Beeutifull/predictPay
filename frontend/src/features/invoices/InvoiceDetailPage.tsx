import { format } from 'date-fns';
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

import Button from '../../components/ui/Button';
import { useClients } from '../../hooks/useClients';
import { useInvoice, useUpdateInvoice, useDeleteInvoice } from '../../hooks/useInvoices';

const InvoiceDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: invoice, isLoading: isInvoiceLoading } = useInvoice(id || '');
  const { data: clients, isLoading: isClientsLoading } = useClients();

  const updateInvoiceMutation = useUpdateInvoice();
  const deleteInvoiceMutation = useDeleteInvoice();

  const handleMarkAsPaid = () => {
    if (id && invoice) {
      updateInvoiceMutation.mutate({
        id: Number(id),
        status: 'paid',
        paymentDate: format(new Date(), 'yyyy-MM-dd'),
      });
    }
  };

  const handleDeleteInvoice = () => {
    if (id) {
      deleteInvoiceMutation.mutate(id, {
        onSuccess: () => {
          navigate('/invoices');
        },
      });
    }
  };

  const getStatusBadgeClasses = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'sent':
        return 'bg-blue-100 text-blue-800';
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isInvoiceLoading || isClientsLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center justify-center py-12">
          <svg
            className="mb-4 h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p className="mb-2 text-lg font-medium text-gray-900">Invoice not found</p>
          <p className="mb-6 text-sm text-gray-500">
            The invoice you&apos;re looking for doesn&apos;t exist or was deleted
          </p>
          <Button as={Link} to="/invoices" variant="primary">
            Back to Invoices
          </Button>
        </div>
      </div>
    );
  }

  const client = clients?.find(c => c.id === invoice.clientId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <div className="flex items-center">
          <h1 className="text-2xl font-bold text-gray-900">Invoice {invoice.number}</h1>
          <span
            className={`ml-4 inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusBadgeClasses(
              invoice.status
            )}`}
          >
            {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
          </span>
        </div>
        <div className="flex space-x-3">
          {invoice.status !== 'paid' && (
            <Button
              variant="primary"
              onClick={handleMarkAsPaid}
              isLoading={updateInvoiceMutation.isLoading}
            >
              Mark as Paid
            </Button>
          )}
          <Button variant="outline" as={Link} to={`/invoices/edit/${invoice.id}`}>
            Edit
          </Button>
          <Button
            variant="outline"
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => setConfirmDelete(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Invoice Details */}
        <div className="lg:col-span-2">
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Invoice Details</h2>

            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-gray-500">Invoice Number</p>
                <p className="mt-1 text-sm text-gray-900">{invoice.number}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Amount</p>
                <p className="mt-1 text-sm text-gray-900">${invoice.amount.toLocaleString()}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Issue Date</p>
                <p className="mt-1 text-sm text-gray-900">
                  {format(new Date(invoice.issueDate), 'MMMM d, yyyy')}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Due Date</p>
                <p className="mt-1 text-sm text-gray-900">
                  {format(new Date(invoice.dueDate), 'MMMM d, yyyy')}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Status</p>
                <p className="mt-1 text-sm">
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusBadgeClasses(
                      invoice.status
                    )}`}
                  >
                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                  </span>
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Payment Date</p>
                <p className="mt-1 text-sm text-gray-900">
                  {invoice.paymentDate
                    ? format(new Date(invoice.paymentDate), 'MMMM d, yyyy')
                    : 'Not paid yet'}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Predicted Payment Date</p>
                <p className="mt-1 text-sm text-gray-900">
                  {invoice.predictedPaymentDate
                    ? format(new Date(invoice.predictedPaymentDate), 'MMMM d, yyyy')
                    : 'Not available'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Client Details */}
        <div>
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Client</h2>

            {client ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Name</p>
                  <p className="mt-1 text-sm text-gray-900">{client.name}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Email</p>
                  <p className="mt-1 text-sm text-gray-900">{client.email || 'Not available'}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Phone</p>
                  <p className="mt-1 text-sm text-gray-900">{client.phone || 'Not available'}</p>
                </div>

                <div className="pt-2">
                  <Button as={Link} to={`/clients/${client.id}`} variant="outline" size="sm">
                    View Client
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Client information not available</p>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
            <h3 className="text-lg font-medium text-gray-900">Delete Invoice</h3>
            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete invoice {invoice.number}? This action cannot be
              undone.
            </p>
            <div className="mt-4 flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button
                variant="outline"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={handleDeleteInvoice}
                isLoading={deleteInvoiceMutation.isLoading}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceDetailPage;
