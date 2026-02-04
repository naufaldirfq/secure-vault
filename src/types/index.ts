export interface Credential {
  id: string;
  title: string;
  username?: string;
  password?: string;
  apiKey?: string;
  token?: string;
  notes?: string;
  category: CredentialCategory;
  createdAt: number;
  updatedAt: number;
}

export type CredentialCategory = 
  | 'password'
  | 'api-key'
  | 'token'
  | 'note'
  | 'other';

export interface VaultState {
  isLocked: boolean;
  credentials: Credential[];
  masterPasswordHash: string | null;
}

export interface User {
  masterPasswordHash: string;
}

export type ViewMode = 'auth' | 'dashboard';
