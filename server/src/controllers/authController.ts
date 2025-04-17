import { Request, Response } from 'express';
import * as authService from '../services/authService';

/**
 * Register a new user with company
 */
export async function register(req: Request, res: Response) {
  try {
    const { email, password, firstName, lastName, companyName } = req.body;
    
    if (!email || !password || !companyName) {
      return res.status(400).json({ 
        error: { message: 'Email, lozinka i naziv kompanije su obavezni' } 
      });
    }
    
    const result = await authService.register({
      email,
      password,
      firstName,
      lastName,
      companyName
    });
    
    return res.status(201).json(result);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Login user
 */
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        error: { message: 'Email i lozinka su obavezni' } 
      });
    }
    
    const result = await authService.login({ email, password });
    
    return res.status(200).json(result);
  } catch (error) {
    const err = error as Error;
    return res.status(401).json({ error: { message: err.message } });
  }
}

/**
 * Refresh authentication token
 */
export async function refreshToken(req: Request, res: Response) {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({ 
        error: { message: 'Refresh token je obavezan' } 
      });
    }
    
    const result = await authService.refreshToken(refreshToken);
    
    return res.status(200).json(result);
  } catch (error) {
    const err = error as Error;
    return res.status(401).json({ error: { message: err.message } });
  }
}

/**
 * Request password reset
 */
export async function forgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ 
        error: { message: 'Email je obavezan' } 
      });
    }
    
    const result = await authService.requestPasswordReset(email);
    
    return res.status(200).json(result);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}

/**
 * Reset password with token
 */
export async function resetPassword(req: Request, res: Response) {
  try {
    const { token, password } = req.body;
    
    if (!token || !password) {
      return res.status(400).json({ 
        error: { message: 'Token i nova lozinka su obavezni' } 
      });
    }
    
    const result = await authService.resetPassword(token, password);
    
    return res.status(200).json(result);
  } catch (error) {
    const err = error as Error;
    return res.status(400).json({ error: { message: err.message } });
  }
}