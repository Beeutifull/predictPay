import { format } from 'date-fns';
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

import ClientForm from '../../components/forms/ClientForm';
import Button from '../../components/ui/Button';
import {
  useClient,
  useClientInvoices,
  useUpdateClient,
  useDeleteClient,
} from '../../hooks/useClients';

const ClientDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: client, isLoading: isClientLoading } = useClient(id || '');
  const { data: invoices, isLoading: isInvoicesLoading } = useClientInvoices(id || '');

  const updateClientMutation = useUpdateClient();
  const deleteClientMutation = useDeleteClient();

  const handleUpdateClient = (data: { name: string; email: string; phone?: string }) => {
    if (id) {
      updateClientMutation.mutate(
        {
          id: Number(id),
          ...data,
        },
        {
          onSuccess: () => {
            setIsEditing(false);
          },
        }
      );
    }
  };

  const handleDeleteClient = () => {
    if (id) {
      deleteClientMutation.mutate(id, {
        onSuccess: () => {
          navigate('/clients');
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

  // Calculate summary
  const summary = {
    totalInvoices: invoices?.length || 0,
    totalAmount: invoices?.reduce((sum, invoice) => sum + invoice.amount, 0) || 0,
    paidAmount:
      invoices
        ?.filter(i => i.status === 'paid')
        .reduce((sum, invoice) => sum + invoice.amount, 0) || 0,
    outstandingAmount:
      invoices
        ?.filter(i => i.status !== 'paid')
        .reduce((sum, invoice) => sum + invoice.amount, 0) || 0,
  };

  if (isClientLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  if (!client) {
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
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <p className="mb-2 text-lg font-medium text-gray-900">Client not found</p>
          <p className="mb-6 text-sm text-gray-500">
            The client you&apos;re looking for doesn&apos;t exist or was deleted
          </p>
          <Button as={Link} to="/clients" variant="primary">
            Back to Clients
          </Button>
        </div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Edit Client</h1>
          <Button variant="outline" onClick={() => setIsEditing(false)}>
            Cancel
          </Button>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <ClientForm
            client={client}
            onSubmit={handleUpdateClient}
            isLoading={updateClientMutation.isLoading}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={() => setIsEditing(true)}>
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
        {/* Client Details */}
        <div>
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Client Details</h2>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="mt-1 text-sm text-gray-900">{client.email || 'Not available'}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Phone</p>
                <p className="mt-1 text-sm text-gray-900">{client.phone || 'Not available'}</p>
              </div>
            </div>
          </div>

          {/* Payment Profile */}
          <div className="mt-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-medium text-gray-900">Payment Profile</h2>

            {client.paymentProfile ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Average Payment Time</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {client.paymentProfile.averagePaymentTime} days
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">On-Time Payment Rate</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {(client.paymentProfile.onTimePaymentRate * 100).toFixed(0)}%
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Late Payment Rate</p>
                  <p className="mt-1 text-sm text-gray-900">
                    {(client.paymentProfile.latePaymentRate * 100).toFixed(0)}%
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Total Outstanding</p>
                  <p className="mt-1 text-sm text-gray-900">
                    ${client.paymentProfile.totalOutstanding.toLocaleString()}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                Payment profile not available yet. It will be generated after this client has
                invoice payment history.
              </p>
            )}
          </div>
        </div>

        {/* Invoices */}
        <div className="lg:col-span-2">
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">Invoices</h2>
              <Button as={Link} to="/invoices/new" variant="outline" size="sm">
                Create Invoice
              </Button>
            </div>

            {/* Invoice Summary */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">Total Invoices</p>
                <p className="mt-1 text-xl font-semibold text-gray-900">{summary.totalInvoices}</p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">Total Amount</p>
                <p className="mt-1 text-xl font-semibold text-gray-900">
                  ${summary.totalAmount.toLocaleString()}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">Paid Amount</p>
                <p className="mt-1 text-xl font-semibold text-green-600">
                  ${summary.paidAmount.toLocaleString()}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs font-medium text-gray-500">Outstanding</p>
                <p className="mt-1 text-xl font-semibold text-primary-600">
                  ${summary.outstandingAmount.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Invoices List */}
            {isInvoicesLoading ? (
              <div className="flex h-40 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
              </div>
            ) : invoices && invoices.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Invoice
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Amount
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Date
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Due Date
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {invoices.map(invoice => (
                      <tr key={invoice.id} className="hover:bg-gray-50">
                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                          <Link
                            to={`/invoices/${invoice.id}`}
                            className="font-medium text-primary-600 hover:text-primary-500"
                          >
                            {invoice.number}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900">
                          ${invoice.amount.toLocaleString()}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900">
                          {format(new Date(invoice.issueDate), 'MMM d, yyyy')}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900">
                          {format(new Date(invoice.dueDate), 'MMM d, yyyy')}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                          <span
                            className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusBadgeClasses(
                              invoice.status
                            )}`}
                          >
                            {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex h-40 flex-col items-center justify-center">
                <svg
                  className="mb-4 h-10 w-10 text-gray-400"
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
                <p className="text-sm text-gray-500">No invoices found for this client</p>
                <Button as={Link} to="/invoices/new" variant="outline" size="sm" className="mt-4">
                  Create Invoice
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
            <h3 className="text-lg font-medium text-gray-900">Delete Client</h3>
            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete {client.name}? This will also remove all associated
              invoices and payment history.
            </p>
            <div className="mt-4 flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button
                variant="outline"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={handleDeleteClient}
                isLoading={deleteClientMutation.isLoading}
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

export default ClientDetailPage;
