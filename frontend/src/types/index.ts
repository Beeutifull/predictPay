// User and Auth types
export interface User {
  id: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
  companyId: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Company {
  id: number;
  name: string;
}

// Invoice types
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface Invoice {
  id: number;
  number: string;
  amount: number;
  issueDate: string;
  dueDate: string;
  paymentDate: string | null;
  status: InvoiceStatus;
  clientId: number;
  clientName?: string;
  predictedPaymentDate?: string;
}

// Client types
export interface Client {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  paymentProfile?: ClientPaymentProfile;
}

export interface ClientPaymentProfile {
  averagePaymentTime: number;
  onTimePaymentRate: number;
  latePaymentRate: number;
  totalOutstanding: number;
}

// Reminders
export interface ReminderTemplate {
  id: number;
  name: string;
  subject: string;
  body: string;
  type: 'email' | 'sms';
  timing: number; // days before/after due date
}

export interface Reminder {
  id: number;
  invoiceId: number;
  templateId: number;
  sentAt: string | null;
  status: 'scheduled' | 'sent' | 'failed';
}

// Forecast
export interface CashflowForecast {
  date: string;
  inflow: number;
  outflow: number;
  balance: number;
}

// Integration
export interface Integration {
  id: number;
  type: string;
  status: 'connected' | 'error' | 'disconnected';
  lastSync: string | null;
}

// Settings
export interface Settings {
  companyId: number;
  notificationEmail: string | null;
  timezone: string;
  preferences: Record<string, any>;
}

// API Error
export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}
