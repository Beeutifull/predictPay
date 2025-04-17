import express from 'express';
import cors from 'cors';
import { json, urlencoded } from 'express';
import { authRoutes } from './routes/authRoutes';
import { invoiceRoutes } from './routes/invoiceRoutes';
import { clientRoutes } from './routes/clientRoutes';
import { forecastRoutes } from './routes/forecastRoutes';
import { reminderRoutes } from './routes/reminderRoutes';
import { settingsRoutes } from './routes/settingsRoutes';
import { integrationRoutes } from './routes/integrationRoutes';
import { errorHandler } from './middleware/errorHandler';
import { connectDB } from './config/db';

// Connect to database
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(json());
app.use(urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/forecast', forecastRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/integrations', integrationRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Error handling middleware
app.use(errorHandler);

export { app };
