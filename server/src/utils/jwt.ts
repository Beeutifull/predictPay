import jwt from 'jsonwebtoken';

export const generateToken = (userId: number, companyId: number): string => {
  return jwt.sign(
    { userId, companyId },
    process.env.JWT_SECRET as string,
    { expiresIn: process.env.JWT_EXPIRY || '1h' }
  );
};

export const generateRefreshToken = (userId: number, companyId: number): string => {
  return jwt.sign(
    { userId, companyId },
    process.env.JWT_SECRET as string,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d' }
  );
};

export const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET as string);
  } catch (error) {
    throw new Error('Neispravan token');
  }
};
