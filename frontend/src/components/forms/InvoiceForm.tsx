import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Invoice } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';

const invoiceSchema = z.object({
  number: z.string().min(1, 'Invoice number is required'),
  amount: z.string().min(1, 'Amount is required'),
  issueDate: z.string().min(1, 'Issue date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  status: z.string().min(1, 'Status is required'),
  clientId: z.string().min(1, 'Client is required'),
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

interface InvoiceFormProps {
  invoice?: Partial<Invoice>;
  clients: { id: number; name: string }[];
  onSubmit: (data: InvoiceFormValues) => void;
  isLoading?: boolean;
}

const InvoiceForm = ({ invoice, clients, onSubmit, isLoading = false }: InvoiceFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      number: invoice?.number || '',
      amount: invoice?.amount ? String(invoice.amount) : '',
      issueDate: invoice?.issueDate ? invoice.issueDate.split('T')[0] : '',
      dueDate: invoice?.dueDate ? invoice.dueDate.split('T')[0] : '',
      status: invoice?.status || 'draft',
      clientId: invoice?.clientId ? String(invoice.clientId) : '',
    },
  });

  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'sent', label: 'Sent' },
    { value: 'paid', label: 'Paid' },
    { value: 'overdue', label: 'Overdue' },
  ];

  const clientOptions = clients.map(client => ({
    value: String(client.id),
    label: client.name,
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Input
          label="Invoice Number"
          fullWidth
          error={errors.number?.message}
          {...register('number')}
        />

        <Input
          label="Amount"
          type="number"
          step="0.01"
          fullWidth
          error={errors.amount?.message}
          {...register('amount')}
        />

        <Input
          label="Issue Date"
          type="date"
          fullWidth
          error={errors.issueDate?.message}
          {...register('issueDate')}
        />

        <Input
          label="Due Date"
          type="date"
          fullWidth
          error={errors.dueDate?.message}
          {...register('dueDate')}
        />

        <Select
          label="Status"
          options={statusOptions}
          fullWidth
          error={errors.status?.message}
          {...register('status')}
        />

        <Select
          label="Client"
          options={clientOptions}
          fullWidth
          error={errors.clientId?.message}
          {...register('clientId')}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" isLoading={isLoading}>
          {invoice?.id ? 'Update Invoice' : 'Create Invoice'}
        </Button>
      </div>
    </form>
  );
};

export default InvoiceForm;
