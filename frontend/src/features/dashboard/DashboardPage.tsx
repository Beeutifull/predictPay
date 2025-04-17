import { format, addDays } from 'date-fns';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import CashflowChart from '../../components/charts/CashflowChart';
import Button from '../../components/ui/Button';
import { useCashflowForecast } from '../../hooks/useCashflow';
import { useInvoices } from '../../hooks/useInvoices';

const DashboardPage = () => {
  const [forecastDays, setForecastDays] = useState(30);

  const { data: cashflowData, isLoading: isCashflowLoading } = useCashflowForecast(forecastDays);

  const { data: upcomingInvoices, isLoading: isInvoicesLoading } = useInvoices({
    status: 'sent',
    dueDate: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    _sort: 'dueDate',
    _order: 'asc',
    _limit: 5,
  });

  // Calculate summary metrics
  const summary = {
    totalOutstanding: 0,
    overdueAmount: 0,
    expectedThisMonth: 0,
  };

  if (upcomingInvoices) {
    upcomingInvoices.forEach(invoice => {
      summary.totalOutstanding += invoice.amount;

      if (invoice.status === 'overdue') {
        summary.overdueAmount += invoice.amount;
      }

      const dueDate = new Date(invoice.dueDate);
      const today = new Date();
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

      if (dueDate <= endOfMonth) {
        summary.expectedThisMonth += invoice.amount;
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Overview of your cash flow and financial status</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button as={Link} to="/invoices/new" variant="primary">
            Create Invoice
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-medium text-gray-500">Total Outstanding</h2>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            ${summary.totalOutstanding.toLocaleString()}
          </p>
          <p className="mt-2 text-sm text-gray-500">Across all unpaid invoices</p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-medium text-gray-500">Overdue Amount</h2>
          <p className="mt-2 text-3xl font-bold text-red-600">
            ${summary.overdueAmount.toLocaleString()}
          </p>
          <p className="mt-2 text-sm text-gray-500">Past due invoices requiring action</p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-medium text-gray-500">Expected This Month</h2>
          <p className="mt-2 text-3xl font-bold text-green-600">
            ${summary.expectedThisMonth.toLocaleString()}
          </p>
          <p className="mt-2 text-sm text-gray-500">Projected to receive this month</p>
        </div>
      </div>

      {/* Cash Flow Chart */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-col items-start justify-between sm:flex-row sm:items-center">
          <h2 className="text-lg font-medium text-gray-900">Cash Flow Forecast</h2>
          <div className="mt-2 flex items-center space-x-2 sm:mt-0">
            <select
              value={forecastDays}
              onChange={e => setForecastDays(Number(e.target.value))}
              className="rounded-md border-gray-300 py-1 pl-3 pr-8 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value={30}>Next 30 Days</option>
              <option value={60}>Next 60 Days</option>
              <option value={90}>Next 90 Days</option>
            </select>
          </div>
        </div>

        {isCashflowLoading ? (
          <div className="flex h-80 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
          </div>
        ) : cashflowData && cashflowData.length > 0 ? (
          <CashflowChart data={cashflowData} height={350} />
        ) : (
          <div className="flex h-80 items-center justify-center">
            <p className="text-gray-500">No forecast data available</p>
          </div>
        )}
      </div>

      {/* Upcoming Invoices */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-900">Upcoming Invoices</h2>
          <Link
            to="/invoices"
            className="text-sm font-medium text-primary-600 hover:text-primary-500"
          >
            View all
          </Link>
        </div>

        {isInvoicesLoading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
          </div>
        ) : upcomingInvoices && upcomingInvoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Invoice
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Client
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Amount
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Due Date
                  </th>
                  <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Predicted Payment
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {upcomingInvoices.map(invoice => (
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
                      {invoice.clientName || `Client ${invoice.clientId}`}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900">
                      ${invoice.amount.toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900">
                      {format(new Date(invoice.dueDate), 'MMM d, yyyy')}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm">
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
          <div className="flex h-40 items-center justify-center">
            <p className="text-gray-500">No upcoming invoices</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
