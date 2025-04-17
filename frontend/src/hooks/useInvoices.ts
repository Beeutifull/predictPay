import { useQuery, useMutation, useQueryClient } from 'react-query';

import { api } from '../lib/api';
import { Invoice, InvoiceStatus } from '../types';

export interface InvoiceFilters {
  status?: InvoiceStatus | string;
  clientId?: string | number;
  dateFrom?: string;
  dateTo?: string;
  minAmount?: string | number;
  maxAmount?: string | number;
  dueDate?: string;
  _sort?: string;
  _order?: 'asc' | 'desc';
  _limit?: number;
  [key: string]: string | number | boolean | undefined;
}

export function useInvoices(filters?: InvoiceFilters) {
  const queryKey = ['invoices', filters];

  return useQuery(queryKey, async () => {
    const queryParams = filters ? new URLSearchParams(filters).toString() : '';

    return api.get<Invoice[]>(`/invoices${queryParams ? `?${queryParams}` : ''}`);
  });
}

export function useInvoice(id: number | string) {
  return useQuery(
    ['invoice', id],
    async () => {
      return api.get<Invoice>(`/invoices/${id}`);
    },
    {
      enabled: !!id,
    }
  );
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation((invoice: Partial<Invoice>) => api.post<Invoice>('/invoices', invoice), {
    onSuccess: () => {
      queryClient.invalidateQueries('invoices');
    },
  });
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient();

  return useMutation(
    (invoice: Partial<Invoice>) => api.put<Invoice>(`/invoices/${invoice.id}`, invoice),
    {
      onSuccess: data => {
        queryClient.invalidateQueries('invoices');
        queryClient.invalidateQueries(['invoice', data.id]);
      },
    }
  );
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();

  return useMutation((id: number | string) => api.delete<void>(`/invoices/${id}`), {
    onSuccess: () => {
      queryClient.invalidateQueries('invoices');
    },
  });
}
