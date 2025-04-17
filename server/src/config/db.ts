import { PrismaClient } from '@prisma/client';

// Instantiate Prisma client
const prisma = new PrismaClient();

// Connect to database
export const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log('🔌 Database connected successfully');
    return prisma;
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

export { prisma };
