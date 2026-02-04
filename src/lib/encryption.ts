import CryptoJS from 'crypto-js';

const SALT_KEY = 'securevault_salt_v1';

export class EncryptionService {
  private static instance: EncryptionService;
  private masterKey: string | null = null;

  private constructor() {}

  static getInstance(): EncryptionService {
    if (!EncryptionService.instance) {
      EncryptionService.instance = new EncryptionService();
    }
    return EncryptionService.instance;
  }

  setMasterKey(password: string): void {
    this.masterKey = password;
  }

  clearMasterKey(): void {
    this.masterKey = null;
  }

  hasMasterKey(): boolean {
    return this.masterKey !== null;
  }

  hashPassword(password: string): string {
    return CryptoJS.PBKDF2(password, SALT_KEY, {
      keySize: 256 / 32,
      iterations: 100000,
    }).toString();
  }

  verifyPassword(password: string, hash: string): boolean {
    const computedHash = this.hashPassword(password);
    return computedHash === hash;
  }

  encrypt(data: string): string {
    if (!this.masterKey) {
      throw new Error('Master key not set');
    }
    return CryptoJS.AES.encrypt(data, this.masterKey, {
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
      iv: CryptoJS.lib.WordArray.random(16),
    }).toString();
  }

  decrypt(encryptedData: string): string {
    if (!this.masterKey) {
      throw new Error('Master key not set');
    }
    const bytes = CryptoJS.AES.decrypt(encryptedData, this.masterKey, {
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  encryptCredential(credential: Record<string, unknown>): string {
    return this.encrypt(JSON.stringify(credential));
  }

  decryptCredential(encryptedData: string): Record<string, unknown> {
    const decrypted = this.decrypt(encryptedData);
    return JSON.parse(decrypted);
  }
}

export const encryptionService = EncryptionService.getInstance();
