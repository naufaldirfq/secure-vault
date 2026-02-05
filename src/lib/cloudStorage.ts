import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { firebaseAuthService } from './firebaseAuth';
import { encryptionService } from './encryption';
import type { Credential } from '@/types';

interface VaultDocument {
  encryptedCredentials: string;
  masterPasswordHash: string;
  lastSyncedAt: Timestamp;
  version: number;
}

export class CloudStorageService {
  private static instance: CloudStorageService;

  private constructor() {}

  static getInstance(): CloudStorageService {
    if (!CloudStorageService.instance) {
      CloudStorageService.instance = new CloudStorageService();
    }
    return CloudStorageService.instance;
  }

  private getVaultRef() {
    const userId = firebaseAuthService.getUserId();
    if (!userId) {
      throw new Error('User not authenticated');
    }
    return doc(db, 'vaults', userId);
  }

  async vaultExists(): Promise<boolean> {
    try {
      const vaultRef = this.getVaultRef();
      const snapshot = await getDoc(vaultRef);
      return snapshot.exists();
    } catch {
      return false;
    }
  }

  async createVault(
    masterPasswordHash: string,
    encryptedCredentials: Credential[] = []
  ): Promise<void> {
    const vaultRef = this.getVaultRef();
    const data = {
      encryptedCredentials: JSON.stringify(encryptedCredentials),
      masterPasswordHash,
      lastSyncedAt: serverTimestamp(),
      version: 1,
    };
    await setDoc(vaultRef, data);
  }

  async getVault(): Promise<{
    encryptedCredentials: string;
    masterPasswordHash: string;
    lastSyncedAt: number;
    version: number;
  } | null> {
    try {
      const vaultRef = this.getVaultRef();
      const snapshot = await getDoc(vaultRef);
      if (!snapshot.exists()) {
        return null;
      }
      const data = snapshot.data() as VaultDocument;
      return {
        encryptedCredentials: data.encryptedCredentials,
        masterPasswordHash: data.masterPasswordHash,
        lastSyncedAt: data.lastSyncedAt?.toMillis() ?? Date.now(),
        version: data.version,
      };
    } catch {
      return null;
    }
  }

  async updateVault(encryptedCredentials: Credential[]): Promise<void> {
    const vaultRef = this.getVaultRef();
    await updateDoc(vaultRef, {
      encryptedCredentials: JSON.stringify(encryptedCredentials),
      lastSyncedAt: serverTimestamp(),
    });
  }

  async syncCredentials(credentials: Credential[]): Promise<void> {
    if (!encryptionService.hasMasterKey()) {
      throw new Error('Master key not set');
    }

    const encrypted = credentials.map((cred) => ({
      ...cred,
      password: cred.password ? encryptionService.encrypt(cred.password) : undefined,
      apiKey: cred.apiKey ? encryptionService.encrypt(cred.apiKey) : undefined,
      token: cred.token ? encryptionService.encrypt(cred.token) : undefined,
      notes: cred.notes ? encryptionService.encrypt(cred.notes) : undefined,
    }));

    await this.updateVault(encrypted);
  }

  async loadCredentials(): Promise<Credential[]> {
    if (!encryptionService.hasMasterKey()) {
      throw new Error('Master key not set');
    }

    const vault = await this.getVault();
    if (!vault) {
      return [];
    }

    try {
      const encrypted = JSON.parse(vault.encryptedCredentials) as Credential[];
      return encrypted.map((cred) => ({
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

  async verifyMasterPassword(password: string): Promise<boolean> {
    const vault = await this.getVault();
    if (!vault) {
      return false;
    }
    return encryptionService.verifyPassword(password, vault.masterPasswordHash);
  }
}

export const cloudStorageService = CloudStorageService.getInstance();
