import { format, parseISO } from 'date-fns';
import { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

import { CashflowForecast } from '../../types';

interface CashflowChartProps {
  data: CashflowForecast[];
  height?: number;
}

const CashflowChart = ({ data, height = 400 }: CashflowChartProps) => {
  const formattedData = useMemo(() => {
    return data.map(item => ({
      ...item,
      date: format(parseISO(item.date), 'MMM dd'),
      formattedDate: format(parseISO(item.date), 'MMM dd, yyyy'),
    }));
  }, [data]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart
        data={formattedData}
        margin={{
          top: 10,
          right: 30,
          left: 0,
          bottom: 0,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6B7280' }} tickMargin={10} />
        <YAxis
          tickFormatter={formatCurrency}
          tick={{ fontSize: 12, fill: '#6B7280' }}
          tickMargin={10}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            borderRadius: '0.375rem',
            boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
            border: 'none',
            padding: '12px',
          }}
          formatter={(value: number) => [formatCurrency(value)]}
          labelFormatter={(
            label: string,
            payload: Array<{ payload: { formattedDate: string } }>
          ) => {
            if (payload && payload.length > 0) {
              return payload[0].payload.formattedDate;
            }
            return label;
          }}
        />
        <Legend />
        <Area
          type="monotone"
          dataKey="inflow"
          stackId="1"
          stroke="#10B981"
          fill="#D1FAE5"
          name="Inflow"
        />
        <Area
          type="monotone"
          dataKey="outflow"
          stackId="2"
          stroke="#EF4444"
          fill="#FEE2E2"
          name="Outflow"
        />
        <Area type="monotone" dataKey="balance" stroke="#0284C7" fill="#BAE6FD" name="Balance" />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default CashflowChart;
