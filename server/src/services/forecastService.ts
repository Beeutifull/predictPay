import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CashflowDay {
  date: string;
  inflow: number;
  outflow: number;
  balance: number;
}

export class ForecastService {
  async getCashflowForecast(companyId: number, days: number = 30): Promise<CashflowDay[]> {
    // Get current date at start of day
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Calculate end date
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + days);
    
    // Get all invoices that are expected to be paid in this period
    // For company's outgoing invoices (inflow)
    const incomingInvoices = await prisma.invoice.findMany({
      where: {
        companyId,
        status: { in: ['sent', 'overdue'] },
        OR: [
          // Use predicted payment date if available
          {
            predictedPaymentDate: {
              gte: today,
              lt: endDate
            }
          },
          // Fallback to due date if no prediction
          {
            predictedPaymentDate: null,
            dueDate: {
              gte: today,
              lt: endDate
            }
          }
        ]
      }
    });
    
    // We don't have outgoing invoices in our current data model for MVP
    // In a real scenario, we would get expected outflows here
    
    // Initialize days array
    const forecast: CashflowDay[] = [];
    
    // Get current balance (simplified for MVP)
    // In a real implementation, this would come from accounting integrations
    const currentBalance = 10000; // Example starting balance
    
    // Create a map for easier lookups
    const dateMap: Record<string, { inflow: number, outflow: number }> = {};
    
    // Format date as YYYY-MM-DD
    const formatDate = (date: Date): string => {
      return date.toISOString().split('T')[0];
    };
    
    // Initialize each day in the period
    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateStr = formatDate(date);
      
      dateMap[dateStr] = { inflow: 0, outflow: 0 };
    }
    
    // Add expected inflows
    incomingInvoices.forEach(invoice => {
      const paymentDate = invoice.predictedPaymentDate || invoice.dueDate;
      const dateStr = formatDate(paymentDate);
      
      if (dateMap[dateStr]) {
        dateMap[dateStr].inflow += invoice.amount;
      }
    });
    
    // Generate the forecast with running balance
    let runningBalance = currentBalance;
    
    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateStr = formatDate(date);
      
      const inflow = dateMap[dateStr].inflow;
      const outflow = dateMap[dateStr].outflow;
      
      runningBalance += inflow - outflow;
      
      forecast.push({
        date: dateStr,
        inflow,
        outflow,
        balance: runningBalance
      });
    }
    
    return forecast;
  }
}

export const forecastService = new ForecastService();
