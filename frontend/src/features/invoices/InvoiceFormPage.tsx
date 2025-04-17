import { useNavigate, useParams } from 'react-router-dom';

import InvoiceForm from '../../components/forms/InvoiceForm';
import Button from '../../components/ui/Button';
import { useClients } from '../../hooks/useClients';
import { useInvoice, useCreateInvoice, useUpdateInvoice } from '../../hooks/useInvoices';

const InvoiceFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = id !== 'new';

  const { data: invoice, isLoading: isInvoiceLoading } = useInvoice(isEditing && id ? id : '');
  const { data: clients, isLoading: isClientsLoading } = useClients();

  const createInvoiceMutation = useCreateInvoice();
  const updateInvoiceMutation = useUpdateInvoice();

  const handleSubmit = (data: any) => {
    // Convert string values to the correct types
    const formattedData = {
      ...data,
      amount: parseFloat(data.amount),
      clientId: parseInt(data.clientId),
    };

    if (isEditing && invoice) {
      updateInvoiceMutation.mutate(
        {
          id: invoice.id,
          ...formattedData,
        },
        {
          onSuccess: updatedInvoice => {
            navigate(`/invoices/${updatedInvoice.id}`);
          },
        }
      );
    } else {
      createInvoiceMutation.mutate(formattedData, {
        onSuccess: newInvoice => {
          navigate(`/invoices/${newInvoice.id}`);
        },
      });
    }
  };

  // Handle loading states
  if (isEditing && isInvoiceLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  // If we're editing and the invoice doesn't exist, redirect to the new invoice form
  if (isEditing && !invoice) {
    navigate('/invoices/new');
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Invoice' : 'Create Invoice'}
        </h1>
        <Button
          variant="outline"
          onClick={() => navigate(isEditing ? `/invoices/${id}` : '/invoices')}
        >
          Cancel
        </Button>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        {isClientsLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
          </div>
        ) : clients && clients.length > 0 ? (
          <InvoiceForm
            invoice={invoice}
            clients={clients}
            onSubmit={handleSubmit}
            isLoading={createInvoiceMutation.isLoading || updateInvoiceMutation.isLoading}
          />
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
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
            <h2 className="mb-2 text-lg font-medium text-gray-900">No clients found</h2>
            <p className="mb-6 text-sm text-gray-500">
              You need to create at least one client before creating an invoice
            </p>
            <Button onClick={() => navigate('/clients/new')} variant="primary">
              Create Client
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceFormPage;
