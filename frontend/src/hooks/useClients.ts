import { useQuery, useMutation, useQueryClient } from 'react-query';

import { api } from '../lib/api';
import { Client, Invoice } from '../types';

export function useClients() {
  return useQuery('clients', async () => {
    return api.get<Client[]>('/clients');
  });
}

export function useClient(id: number | string) {
  return useQuery(
    ['client', id],
    async () => {
      return api.get<Client>(`/clients/${id}`);
    },
    {
      enabled: !!id,
    }
  );
}

export function useClientInvoices(id: number | string) {
  return useQuery(
    ['client-invoices', id],
    async () => {
      return api.get<Invoice[]>(`/clients/${id}/invoices`);
    },
    {
      enabled: !!id,
    }
  );
}

export function useCreateClient() {
  const queryClient = useQueryClient();

  return useMutation((client: Partial<Client>) => api.post<Client>('/clients', client), {
    onSuccess: () => {
      queryClient.invalidateQueries('clients');
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();

  return useMutation(
    (client: Partial<Client>) => api.put<Client>(`/clients/${client.id}`, client),
    {
      onSuccess: data => {
        queryClient.invalidateQueries('clients');
        queryClient.invalidateQueries(['client', data.id]);
      },
    }
  );
}

export function useDeleteClient() {
  const queryClient = useQueryClient();

  return useMutation((id: number | string) => api.delete<void>(`/clients/${id}`), {
    onSuccess: () => {
      queryClient.invalidateQueries('clients');
    },
  });
}
