import { format } from 'date-fns';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import InvoiceFilterForm from '../../components/forms/InvoiceFilterForm';
import Button from '../../components/ui/Button';
import { useClients } from '../../hooks/useClients';
import { useInvoices } from '../../hooks/useInvoices';

const InvoicesPage = () => {
  const [filters, setFilters] = useState<Record<string, any>>({});

  const { data: invoices, isLoading: isInvoicesLoading } = useInvoices(filters);
  const { data: clients, isLoading: isClientsLoading } = useClients();

  const handleFilterChange = (newFilters: Record<string, any>) => {
    setFilters(newFilters);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-sm text-gray-500">Manage and track all your invoices</p>
        </div>
        <div>
          <Button as={Link} to="/invoices/new" variant="primary">
            Create Invoice
          </Button>
        </div>
      </div>

      {/* Filters */}
      <InvoiceFilterForm
        initialValues={filters}
        onFilterChange={handleFilterChange}
        clients={clients || []}
        isLoading={isInvoicesLoading}
      />

      {/* Invoices List */}
      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        {isInvoicesLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
          </div>
        ) : invoices && invoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Invoice Number
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Client
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Issue Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Due Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Predicted Payment
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoices.map(invoice => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-4 py-4 text-sm">
                      <Link
                        to={`/invoices/${invoice.id}`}
                        className="font-medium text-primary-600 hover:text-primary-500"
                      >
                        {invoice.number}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-900">
                      {invoice.clientName || `Client ${invoice.clientId}`}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-900">
                      ${invoice.amount.toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-900">
                      {format(new Date(invoice.issueDate), 'MMM d, yyyy')}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-900">
                      {format(new Date(invoice.dueDate), 'MMM d, yyyy')}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusBadgeClasses(
                          invoice.status
                        )}`}
                      >
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-sm">
                      {invoice.predictedPaymentDate ? (
                        <span className="text-gray-900">
                          {format(new Date(invoice.predictedPaymentDate), 'MMM d, yyyy')}
                        </span>
                      ) : (
                        <span className="text-gray-500">Not available</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex h-64 flex-col items-center justify-center p-4">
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
            <p className="mb-2 text-lg font-medium text-gray-900">No invoices found</p>
            <p className="text-sm text-gray-500">
              {Object.keys(filters).length > 0
                ? 'Try changing your filters to see more results'
                : 'Create your first invoice to get started'}
            </p>
            {Object.keys(filters).length > 0 ? (
              <Button variant="outline" className="mt-4" onClick={() => setFilters({})}>
                Clear Filters
              </Button>
            ) : (
              <Button as={Link} to="/invoices/new" variant="primary" className="mt-4">
                Create Invoice
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoicesPage;
