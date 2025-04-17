import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { InvoiceStatus } from '../../types';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';

interface InvoiceFilterValues {
  status: string;
  clientId?: string;
  dateFrom?: string;
  dateTo?: string;
  minAmount?: string;
  maxAmount?: string;
}

interface InvoiceFilterFormProps {
  initialValues?: Partial<InvoiceFilterValues>;
  onFilterChange: (filters: Partial<InvoiceFilterValues>) => void;
  clients: { id: number; name: string }[];
  isLoading?: boolean;
}

const InvoiceFilterForm = ({
  initialValues = {},
  onFilterChange,
  clients,
  isLoading = false,
}: InvoiceFilterFormProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const { register, handleSubmit, reset } = useForm<InvoiceFilterValues>({
    defaultValues: {
      status: initialValues.status || '',
      clientId: initialValues.clientId || '',
      dateFrom: initialValues.dateFrom || '',
      dateTo: initialValues.dateTo || '',
      minAmount: initialValues.minAmount || '',
      maxAmount: initialValues.maxAmount || '',
    },
  });

  const onSubmit = (values: InvoiceFilterValues) => {
    // Filter out empty values
    const filters = Object.fromEntries(Object.entries(values).filter(([_, value]) => value !== ''));

    onFilterChange(filters);
  };

  const handleReset = () => {
    reset({
      status: '',
      clientId: '',
      dateFrom: '',
      dateTo: '',
      minAmount: '',
      maxAmount: '',
    });
    onFilterChange({});
  };

  const statusOptions = [
    { value: '', label: 'All statuses' },
    { value: 'draft', label: 'Draft' },
    { value: 'sent', label: 'Sent' },
    { value: 'paid', label: 'Paid' },
    { value: 'overdue', label: 'Overdue' },
  ];

  const clientOptions = [
    { value: '', label: 'All clients' },
    ...clients.map(client => ({
      value: String(client.id),
      label: client.name,
    })),
  ];

  return (
    <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-gray-900">Filters</h2>
        <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? 'Hide' : 'Show'} advanced filters
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          <Select label="Status" options={statusOptions} fullWidth {...register('status')} />

          <Select label="Client" options={clientOptions} fullWidth {...register('clientId')} />

          {isExpanded && (
            <>
              <Input
                label="Min Amount"
                type="number"
                placeholder="0.00"
                fullWidth
                {...register('minAmount')}
              />

              <Input
                label="Max Amount"
                type="number"
                placeholder="0.00"
                fullWidth
                {...register('maxAmount')}
              />

              <Input label="From Date" type="date" fullWidth {...register('dateFrom')} />

              <Input label="To Date" type="date" fullWidth {...register('dateTo')} />
            </>
          )}
        </div>

        <div className="flex justify-end space-x-3">
          <Button type="button" variant="outline" onClick={handleReset}>
            Clear
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Apply Filters
          </Button>
        </div>
      </form>
    </div>
  );
};

export default InvoiceFilterForm;
