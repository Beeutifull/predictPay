import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface IntegrationData {
  type: string;
  config: Record<string, any>;
}

export class IntegrationService {
  async getIntegrations(companyId: number) {
    return prisma.integration.findMany({
      where: { companyId }
    });
  }

  async getIntegrationById(id: number, companyId: number) {
    const integration = await prisma.integration.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!integration) {
      throw new Error('Integracija nije pronađena');
    }

    return integration;
  }

  async getIntegrationByType(type: string, companyId: number) {
    return prisma.integration.findFirst({
      where: { 
        type,
        companyId 
      }
    });
  }

  async createIntegration(data: IntegrationData, companyId: number) {
    // Check if integration of this type already exists
    const existingIntegration = await prisma.integration.findFirst({
      where: { 
        type: data.type,
        companyId 
      }
    });

    if (existingIntegration) {
      throw new Error(`Integracija tipa ${data.type} već postoji`);
    }

    // Create integration
    return prisma.integration.create({
      data: {
        ...data,
        status: 'connected', // Default status for new integration
        companyId
      }
    });
  }

  async updateIntegration(id: number, data: Partial<IntegrationData>, companyId: number) {
    // Verify integration exists and belongs to company
    const integration = await prisma.integration.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!integration) {
      throw new Error('Integracija nije pronađena');
    }

    // If updating config, merge with existing config
    let updatedData = { ...data };
    if (data.config && integration.config) {
      updatedData.config = {
        ...integration.config,
        ...data.config
      };
    }

    return prisma.integration.update({
      where: { id },
      data: updatedData
    });
  }

  async deleteIntegration(id: number, companyId: number) {
    // Verify integration exists and belongs to company
    const integration = await prisma.integration.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!integration) {
      throw new Error('Integracija nije pronađena');
    }

    await prisma.integration.delete({
      where: { id }
    });

    return { success: true };
  }

  async syncIntegration(id: number, companyId: number) {
    // Verify integration exists and belongs to company
    const integration = await prisma.integration.findFirst({
      where: { 
        id,
        companyId 
      }
    });

    if (!integration) {
      throw new Error('Integracija nije pronađena');
    }

    // For MVP, we'll just update the lastSync timestamp
    // In a real implementation, this would call the specific integration's sync method
    const updatedIntegration = await prisma.integration.update({
      where: { id },
      data: {
        lastSync: new Date()
      }
    });

    // Example: if quickbooks integration, call the QuickBooks sync method
    if (integration.type === 'quickbooks') {
      // In a real implementation, this would actually sync with QuickBooks
      // For MVP, we'll just simulate syncing
      // await quickbooksService.syncInvoices(companyId);
    }

    return updatedIntegration;
  }
}

export const integrationService = new IntegrationService();
