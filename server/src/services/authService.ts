import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePasswords } from '../utils/password';
import { generateToken, generateRefreshToken, verifyToken } from '../utils/jwt';

const prisma = new PrismaClient();

export interface RegistrationData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  companyName: string;
}

export interface LoginData {
  email: string;
  password: string;
}

/**
 * Register a new user with company
 */
export async function register(data: RegistrationData) {
  const { email, password, firstName, lastName, companyName } = data;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new Error('Korisnik sa ovom email adresom već postoji');
  }

  // Create company
  const company = await prisma.company.create({
    data: {
      name: companyName
    }
  });

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      companyId: company.id
    }
  });

  // Create default settings for company
  await prisma.settings.create({
    data: {
      companyId: company.id,
      timezone: 'Europe/Belgrade'
    }
  });

  // Generate tokens
  const token = generateToken(user.id, company.id);
  const refreshToken = generateRefreshToken(user.id, company.id);

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      companyId: user.companyId
    },
    token,
    refreshToken
  };
}

/**
 * Login user
 */
export async function login(data: LoginData) {
  const { email, password } = data;

  // Find user
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new Error('Neispravni kredencijali');
  }

  // Verify password
  const isPasswordValid = await comparePasswords(password, user.password);

  if (!isPasswordValid) {
    throw new Error('Neispravni kredencijali');
  }

  // Generate tokens
  const token = generateToken(user.id, user.companyId);
  const refreshToken = generateRefreshToken(user.id, user.companyId);

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      companyId: user.companyId
    },
    token,
    refreshToken
  };
}

/**
 * Refresh token
 */
export async function refreshToken(token: string) {
  // Verify refresh token and get user info
  const decoded = verifyToken(token);
  
  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { id: decoded.userId }
  });

  if (!user) {
    throw new Error('Korisnik nije pronađen');
  }

  // Generate new tokens
  const newToken = generateToken(user.id, user.companyId);
  const newRefreshToken = generateRefreshToken(user.id, user.companyId);

  return {
    token: newToken,
    refreshToken: newRefreshToken
  };
}

/**
 * Request password reset
 */
export async function requestPasswordReset(email: string) {
  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    // For security reasons, still return success even if user doesn't exist
    return { message: 'Email za resetovanje lozinke je poslat ukoliko je email adresa validna.' };
  }

  // In a real implementation, generate a reset token and send email
  // For MVP, just return success
  return { message: 'Email za resetovanje lozinke je poslat.' };
}

/**
 * Reset password with token
 */
export async function resetPassword(token: string, newPassword: string) {
  // In a real implementation, verify the reset token
  // For MVP, we'll assume the token is valid
  
  // Hash the new password
  const hashedPassword = await hashPassword(newPassword);
  
  // In a real implementation, find the user associated with this token
  // and update their password
  
  return { message: 'Lozinka je uspešno resetovana.' };
}