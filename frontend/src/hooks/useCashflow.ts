import { useQuery } from 'react-query';

import { api } from '../lib/api';
import { CashflowForecast } from '../types';

export function useCashflowForecast(days = 30) {
  return useQuery(
    ['cashflow', days],
    async () => {
      return api.get<CashflowForecast[]>(`/forecast/cashflow?days=${days}`);
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );
}
