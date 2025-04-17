import bcrypt from 'bcryptjs';

export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

export const comparePasswords = async (
  providedPassword: string,
  storedPassword: string
): Promise<boolean> => {
  return bcrypt.compare(providedPassword, storedPassword);
};
