import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface SettingsData {
  notificationEmail?: string;
  timezone?: string;
  preferences?: Record<string, any>;
}

export class SettingsService {
  async getSettings(companyId: number) {
    const settings = await prisma.settings.findUnique({
      where: { companyId }
    });

    if (!settings) {
      // Create default settings if none exist
      return this.createDefaultSettings(companyId);
    }

    return settings;
  }

  async updateSettings(companyId: number, data: SettingsData) {
    // Check if settings exist
    const existingSettings = await prisma.settings.findUnique({
      where: { companyId }
    });

    if (!existingSettings) {
      // Create settings with provided data
      return prisma.settings.create({
        data: {
          companyId,
          ...data
        }
      });
    }

    // If updating preferences, merge with existing preferences
    let updatedData = { ...data };
    if (data.preferences && existingSettings.preferences) {
      updatedData.preferences = {
        ...existingSettings.preferences,
        ...data.preferences
      };
    }

    // Update settings
    return prisma.settings.update({
      where: { companyId },
      data: updatedData
    });
  }

  private async createDefaultSettings(companyId: number) {
    return prisma.settings.create({
      data: {
        companyId,
        timezone: 'Europe/Belgrade',
        preferences: {
          emailNotifications: true,
          defaultReminderDays: 3
        }
      }
    });
  }
}

export const settingsService = new SettingsService();
