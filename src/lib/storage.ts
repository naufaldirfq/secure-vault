import type { Credential } from '@/types';
import { encryptionService } from './encryption';

const STORAGE_KEYS = {
  MASTER_HASH: 'securevault_master_hash',
  CREDENTIALS: 'securevault_credentials',
  SESSION_ACTIVE: 'securevault_session_active',
};

export class StorageService {
  private static instance: StorageService;

  private constructor() {}

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  hasMasterPassword(): boolean {
    return localStorage.getItem(STORAGE_KEYS.MASTER_HASH) !== null;
  }

  setMasterPasswordHash(hash: string): void {
    localStorage.setItem(STORAGE_KEYS.MASTER_HASH, hash);
  }

  getMasterPasswordHash(): string | null {
    return localStorage.getItem(STORAGE_KEYS.MASTER_HASH);
  }

  verifyMasterPassword(password: string): boolean {
    const hash = this.getMasterPasswordHash();
    if (!hash) return false;
    return encryptionService.verifyPassword(password, hash);
  }

  setSessionActive(active: boolean): void {
    if (active) {
      sessionStorage.setItem(STORAGE_KEYS.SESSION_ACTIVE, 'true');
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION_ACTIVE);
    }
  }

  isSessionActive(): boolean {
    return sessionStorage.getItem(STORAGE_KEYS.SESSION_ACTIVE) === 'true';
  }

  saveCredentials(credentials: Credential[]): void {
    if (!encryptionService.hasMasterKey()) {
      throw new Error('Master key not set');
    }
    const encrypted = credentials.map(cred => ({
      ...cred,
      password: cred.password ? encryptionService.encrypt(cred.password) : undefined,
      apiKey: cred.apiKey ? encryptionService.encrypt(cred.apiKey) : undefined,
      token: cred.token ? encryptionService.encrypt(cred.token) : undefined,
      notes: cred.notes ? encryptionService.encrypt(cred.notes) : undefined,
    }));
    localStorage.setItem(STORAGE_KEYS.CREDENTIALS, JSON.stringify(encrypted));
  }

  loadCredentials(): Credential[] {
    if (!encryptionService.hasMasterKey()) {
      throw new Error('Master key not set');
    }
    const data = localStorage.getItem(STORAGE_KEYS.CREDENTIALS);
    if (!data) return [];
    
    try {
      const encrypted = JSON.parse(data) as Credential[];
      return encrypted.map(cred => ({
        ...cred,
        password: cred.password ? encryptionService.decrypt(cred.password) : undefined,
        apiKey: cred.apiKey ? encryptionService.decrypt(cred.apiKey) : undefined,
        token: cred.token ? encryptionService.decrypt(cred.token) : undefined,
        notes: cred.notes ? encryptionService.decrypt(cred.notes) : undefined,
      }));
    } catch {
      return [];
    }
  }

  clearAll(): void {
    localStorage.removeItem(STORAGE_KEYS.MASTER_HASH);
    localStorage.removeItem(STORAGE_KEYS.CREDENTIALS);
    sessionStorage.removeItem(STORAGE_KEYS.SESSION_ACTIVE);
  }
}

export const storageService = StorageService.getInstance();
