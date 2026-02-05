import type { Credential } from '@/types';
import { unifiedStorageService } from './unifiedStorage';
import { encryptionService } from './encryption';

export interface MigrationResult {
  success: boolean;
  migratedCount: number;
  error?: string;
}

export class MigrationService {
  private static instance: MigrationService;

  private constructor() {}

  static getInstance(): MigrationService {
    if (!MigrationService.instance) {
      MigrationService.instance = new MigrationService();
    }
    return MigrationService.instance;
  }

  /**
   * Migrate local vault to cloud
   */
  async localToCloud(): Promise<MigrationResult> {
    try {
      // Get local credentials
      const localCredentials = unifiedStorageService.getLocalCredentials();

      // Get master password hash from local
      const masterHash = unifiedStorageService.getMasterPasswordHash();
      if (!masterHash) {
        return {
          success: false,
          migratedCount: 0,
          error: 'No local vault found',
        };
      }

      // Check if cloud vault already exists
      const cloudExists = await unifiedStorageService.hasCloudVault();
      if (cloudExists) {
        return {
          success: false,
          migratedCount: 0,
          error: 'Cloud vault already exists. Please merge instead.',
        };
      }

      // Migrate to cloud
      await unifiedStorageService.saveToCloud(localCredentials, masterHash);

      return {
        success: true,
        migratedCount: localCredentials.length,
      };
    } catch (error) {
      return {
        success: false,
        migratedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error during migration',
      };
    }
  }

  /**
   * Migrate cloud vault to local
   */
  async cloudToLocal(): Promise<MigrationResult> {
    try {
      // Get cloud credentials
      const cloudCredentials = await unifiedStorageService.getCloudCredentials();

      // Get master password hash from cloud
      const vault = await this.getCloudVaultData();
      if (!vault) {
        return {
          success: false,
          migratedCount: 0,
          error: 'No cloud vault found',
        };
      }

      // Check if local vault already exists
      const localExists = unifiedStorageService.hasLocalVault();
      if (localExists) {
        return {
          success: false,
          migratedCount: 0,
          error: 'Local vault already exists. Please merge instead.',
        };
      }

      // Set master password hash locally
      unifiedStorageService.setLocalMasterPasswordHash(vault.masterPasswordHash);

      // Migrate to local
      unifiedStorageService.saveToLocal(cloudCredentials);

      return {
        success: true,
        migratedCount: cloudCredentials.length,
      };
    } catch (error) {
      return {
        success: false,
        migratedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error during migration',
      };
    }
  }

  /**
   * Merge local and cloud credentials
   * When there are conflicts (same ID), prefer the newer updatedAt
   */
  async mergeLocalAndCloud(): Promise<MigrationResult> {
    try {
      const localCredentials = unifiedStorageService.getLocalCredentials();
      const cloudCredentials = await unifiedStorageService.getCloudCredentials();

      // Create a map for merged credentials
      const mergedMap = new Map<string, Credential>();

      // Add local credentials
      for (const cred of localCredentials) {
        mergedMap.set(cred.id, cred);
      }

      // Merge cloud credentials, resolving conflicts by updatedAt
      for (const cloudCred of cloudCredentials) {
        const localCred = mergedMap.get(cloudCred.id);
        if (!localCred) {
          // No conflict, add cloud credential
          mergedMap.set(cloudCred.id, cloudCred);
        } else if (cloudCred.updatedAt > localCred.updatedAt) {
          // Cloud is newer, use cloud version
          mergedMap.set(cloudCred.id, cloudCred);
        }
        // Otherwise keep local (newer or same age)
      }

      const mergedCredentials = Array.from(mergedMap.values());

      // Save to current mode
      await unifiedStorageService.saveCredentials(mergedCredentials);

      return {
        success: true,
        migratedCount: mergedCredentials.length,
      };
    } catch (error) {
      return {
        success: false,
        migratedCount: 0,
        error: error instanceof Error ? error.message : 'Unknown error during merge',
      };
    }
  }

  /**
   * Get cloud vault data including master password hash
   */
  private async getCloudVaultData(): Promise<{
    encryptedCredentials: string;
    masterPasswordHash: string;
    lastSyncedAt: number;
    version: number;
  } | null> {
    // Access cloud storage service directly to get vault data
    const { cloudStorageService } = await import('./cloudStorage');
    return await cloudStorageService.getVault();
  }

  /**
   * Clear local data after successful cloud migration
   */
  clearLocalData(): void {
    unifiedStorageService.clearLocalData();
  }

  /**
   * Verify master password matches both local and cloud
   * Note: This uses hash comparison directly to avoid affecting the rate limiter
   */
  async verifyPasswordForMigration(password: string): Promise<{
    localMatch: boolean;
    cloudMatch: boolean;
  }> {
    const localHash = unifiedStorageService.getMasterPasswordHash();
    const cloudVault = await this.getCloudVaultData();

    // Use direct hash comparison to avoid triggering rate limiter during migration checks
    const passwordHash = encryptionService.hashPassword(password);

    const localMatch = localHash ? passwordHash === localHash : false;
    const cloudMatch = cloudVault ? passwordHash === cloudVault.masterPasswordHash : false;

    return { localMatch, cloudMatch };
  }
}

export const migrationService = MigrationService.getInstance();
