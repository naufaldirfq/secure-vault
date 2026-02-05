import type { Credential, StorageMode } from '@/types';
import { encryptionService } from './encryption';
import { storageService } from './storage';
import { cloudStorageService } from './cloudStorage';

const STORAGE_MODE_KEY = 'securevault_storage_mode';

export class UnifiedStorageService {
  private static instance: UnifiedStorageService;
  private mode: StorageMode = 'local';
  private operationLock: Promise<void> = Promise.resolve();

  private constructor() {
    // Load saved mode from localStorage
    const savedMode = localStorage.getItem(STORAGE_MODE_KEY) as StorageMode | null;
    if (savedMode === 'local' || savedMode === 'cloud') {
      this.mode = savedMode;
    }
  }

  /**
   * Acquire a lock for storage operations to prevent race conditions
   */
  private async acquireLock(): Promise<() => void> {
    // Wait for any existing operation to complete
    await this.operationLock;

    // Create a new lock
    let releaseLock: () => void;
    this.operationLock = new Promise((resolve) => {
      releaseLock = resolve;
    });

    return () => {
      releaseLock();
    };
  }

  static getInstance(): UnifiedStorageService {
    if (!UnifiedStorageService.instance) {
      UnifiedStorageService.instance = new UnifiedStorageService();
    }
    return UnifiedStorageService.instance;
  }

  getMode(): StorageMode {
    return this.mode;
  }

  setMode(mode: StorageMode): void {
    this.mode = mode;
    localStorage.setItem(STORAGE_MODE_KEY, mode);
  }

  isCloudMode(): boolean {
    return this.mode === 'cloud';
  }

  isLocalMode(): boolean {
    return this.mode === 'local';
  }

  async saveCredentials(credentials: Credential[]): Promise<void> {
    const release = await this.acquireLock();
    try {
      if (this.mode === 'cloud') {
        await cloudStorageService.syncCredentials(credentials);
      } else {
        storageService.saveCredentials(credentials);
      }
    } finally {
      release();
    }
  }

  async loadCredentials(): Promise<Credential[]> {
    const release = await this.acquireLock();
    try {
      if (this.mode === 'cloud') {
        return await cloudStorageService.loadCredentials();
      } else {
        return storageService.loadCredentials();
      }
    } finally {
      release();
    }
  }

  async hasVault(): Promise<boolean> {
    if (this.mode === 'cloud') {
      return await cloudStorageService.vaultExists();
    } else {
      return storageService.hasMasterPassword();
    }
  }

  hasLocalVault(): boolean {
    return storageService.hasMasterPassword();
  }

  async hasCloudVault(): Promise<boolean> {
    return await cloudStorageService.vaultExists();
  }

  async verifyMasterPassword(password: string): Promise<boolean> {
    if (this.mode === 'cloud') {
      return await cloudStorageService.verifyMasterPassword(password);
    } else {
      return storageService.verifyMasterPassword(password);
    }
  }

  async setMasterPassword(password: string): Promise<void> {
    const hash = encryptionService.hashPassword(password);

    if (this.mode === 'cloud') {
      await cloudStorageService.createVault(hash, []);
    } else {
      storageService.setMasterPasswordHash(hash);
    }
  }

  getMasterPasswordHash(): string | null {
    // Only available in local mode
    return storageService.getMasterPasswordHash();
  }

  setSessionActive(active: boolean): void {
    storageService.setSessionActive(active);
  }

  isSessionActive(): boolean {
    return storageService.isSessionActive();
  }

  // For migration purposes - get local credentials
  getLocalCredentials(): Credential[] {
    return storageService.loadCredentials();
  }

  // For migration purposes - get cloud credentials
  async getCloudCredentials(): Promise<Credential[]> {
    return await cloudStorageService.loadCredentials();
  }

  // For migration purposes - save to specific location
  async saveToCloud(credentials: Credential[], masterPasswordHash: string): Promise<void> {
    const release = await this.acquireLock();
    try {
      await cloudStorageService.createVault(masterPasswordHash, credentials.map(cred => ({
        ...cred,
        password: cred.password ? encryptionService.encrypt(cred.password) : undefined,
        apiKey: cred.apiKey ? encryptionService.encrypt(cred.apiKey) : undefined,
        token: cred.token ? encryptionService.encrypt(cred.token) : undefined,
        notes: cred.notes ? encryptionService.encrypt(cred.notes) : undefined,
      })));
    } finally {
      release();
    }
  }

  saveToLocal(credentials: Credential[]): void {
    storageService.saveCredentials(credentials);
  }

  setLocalMasterPasswordHash(hash: string): void {
    storageService.setMasterPasswordHash(hash);
  }

  clearLocalData(): void {
    storageService.clearAll();
  }
}

export const unifiedStorageService = UnifiedStorageService.getInstance();
