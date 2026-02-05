import CryptoJS from 'crypto-js';

const SALT_KEY = 'securevault_salt_v1';
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 5 * 60 * 1000; // 5 minutes
const MAX_PASSWORD_LENGTH = 128; // Prevent DoS via extra-long passwords

export class EncryptionService {
  private static instance: EncryptionService;
  private masterKey: string | null = null;
  private failedAttempts = 0;
  private lockoutEndTime: number | null = null;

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
    // Prevent DoS via extremely long passwords
    if (password.length > MAX_PASSWORD_LENGTH) {
      throw new Error(`Password exceeds maximum length of ${MAX_PASSWORD_LENGTH} characters`);
    }
    return CryptoJS.PBKDF2(password, SALT_KEY, {
      keySize: 256 / 32,
      iterations: 100000,
    }).toString();
  }

  /**
   * Timing-safe string comparison to prevent timing attacks
   * Compares two strings in constant time regardless of their content
   */
  private timingSafeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) {
      // Still do the comparison to maintain constant time, just with different data
      const dummy = '0'.repeat(b.length);
      this.constantTimeCompare(dummy, b);
      return false;
    }
    return this.constantTimeCompare(a, b);
  }

  /**
   * Compare two strings of equal length in constant time
   */
  private constantTimeCompare(a: string, b: string): boolean {
    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return result === 0;
  }

  verifyPassword(password: string, hash: string): boolean {
    // Check if currently locked out
    if (this.lockoutEndTime && Date.now() < this.lockoutEndTime) {
      const remainingSeconds = Math.ceil((this.lockoutEndTime - Date.now()) / 1000);
      throw new Error(`Too many failed attempts. Please try again in ${remainingSeconds} seconds.`);
    }

    // Clear lockout if expired
    if (this.lockoutEndTime && Date.now() >= this.lockoutEndTime) {
      this.lockoutEndTime = null;
      this.failedAttempts = 0;
    }

    try {
      const computedHash = this.hashPassword(password);
      // Use timing-safe comparison to prevent timing attacks
      const isValid = this.timingSafeEqual(computedHash, hash);

      if (!isValid) {
        this.failedAttempts++;
        if (this.failedAttempts >= MAX_ATTEMPTS) {
          this.lockoutEndTime = Date.now() + LOCKOUT_DURATION;
          throw new Error(`Too many failed attempts. Locked out for 5 minutes.`);
        }
      } else {
        // Reset on successful verification
        this.failedAttempts = 0;
        this.lockoutEndTime = null;
      }

      return isValid;
    } catch (error) {
      // If hashing fails (e.g., password too long), count as failed attempt
      this.failedAttempts++;
      if (this.failedAttempts >= MAX_ATTEMPTS) {
        this.lockoutEndTime = Date.now() + LOCKOUT_DURATION;
        throw new Error(`Too many failed attempts. Locked out for 5 minutes.`);
      }
      throw error;
    }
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
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, this.masterKey, {
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });
      const result = bytes.toString(CryptoJS.enc.Utf8);
      // Check if decryption produced valid output
      if (!result) {
        throw new Error('Decryption failed - invalid key or corrupted data');
      }
      return result;
    } catch {
      throw new Error('Decryption failed - invalid key or corrupted data');
    }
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
