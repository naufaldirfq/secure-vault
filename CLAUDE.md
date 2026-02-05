# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SecureVault is a client-side password manager built with React 19, TypeScript, and Vite. Data is encrypted client-side using AES-CBC encryption and can be stored either locally in the browser's localStorage or synced to Firebase Firestore cloud storage. The app supports both local-only mode and cloud sync mode with cross-device synchronization.

## Development Commands

```bash
# Start development server
npm run dev

# Build for production (outputs to dist/)
npm run build

# Run ESLint
npm run lint

# Preview production build
npm run preview
```

## Architecture

### Security Model
- **Encryption**: AES-CBC via CryptoJS with random IVs (client-side only)
- **Key Derivation**: PBKDF2 with 100,000 iterations, 256-bit keys
- **Local Storage**: localStorage for encrypted credentials and master password hash; sessionStorage for session state
- **Cloud Storage**: Firebase Firestore stores only encrypted blobs
- **Master Key**: Held in memory only (never persisted); required for all encryption/decryption operations
- **Zero-Knowledge**: Firebase/Firestore never sees unencrypted data or master passwords

### Storage Modes

**Local Mode:**
- All data stored in browser's localStorage
- No account required
- No internet connection needed after initial load
- Data isolated to single device

**Cloud Sync Mode:**
- Encrypted data synced to Firebase Firestore
- Firebase Authentication (Email/Password or Google OAuth) for identity
- Same client-side encryption as local mode
- Cross-device synchronization
- Automatic backup

### Core Services

**EncryptionService** (`src/lib/encryption.ts`)
- Singleton that manages the master encryption key in memory
- Provides `encrypt()`/`decrypt()` for credential fields
- `hashPassword()` for master password hashing
- Used in both local and cloud modes

**StorageService** (`src/lib/storage.ts`)
- Singleton for localStorage/sessionStorage operations
- Automatically encrypts sensitive fields before saving
- Decrypts on load when master key is available

**FirebaseAuthService** (`src/lib/firebaseAuth.ts`)
- Firebase Authentication operations
- Email/password and Google OAuth sign-in
- Auth state monitoring

**CloudStorageService** (`src/lib/cloudStorage.ts`)
- Firestore CRUD operations for vault documents
- Path: `/vaults/{userId}`
- Stores: encryptedCredentials (JSON string), masterPasswordHash, lastSyncedAt, version

**UnifiedStorageService** (`src/lib/unifiedStorage.ts`)
- Abstraction layer that routes to local or cloud storage based on mode
- Persists storage mode preference in localStorage
- Handles mode switching and migration helpers

**MigrationService** (`src/lib/migration.ts`)
- Handles migration between local and cloud storage
- `localToCloud()`: Migrate local vault to cloud
- `cloudToLocal()`: Migrate cloud vault to local
- `mergeLocalAndCloud()`: Merge credentials from both sources

### Data Flow

**Local Mode:**
1. User enters master password → hashed via PBKDF2 → stored in localStorage
2. On unlock, master password sets the encryption key in memory
3. Credentials decrypted on load, encrypted on save
4. Session active flag in sessionStorage determines auth state

**Cloud Mode:**
1. User authenticates with Firebase (Google or Email/Password)
2. User enters master password (same encryption as local mode)
3. Master password hash stored in Firestore (for verification on other devices)
4. Credentials encrypted client-side before syncing to Firestore
5. On other devices: Firebase auth → master password verification → decrypt credentials

### Type Definitions

**Credential** (`src/types/index.ts`):
```typescript
interface Credential {
  id: string;
  title: string;
  username?: string;
  password?: string;   // encrypted in storage
  apiKey?: string;     // encrypted in storage
  token?: string;      // encrypted in storage
  notes?: string;      // encrypted in storage
  category: 'password' | 'api-key' | 'token' | 'note' | 'other';
  createdAt: number;
  updatedAt: number;
}

type StorageMode = 'local' | 'cloud';

interface CloudVault {
  userId: string;
  encryptedCredentials: string; // JSON string of encrypted Credential[]
  masterPasswordHash: string;   // PBKDF2 hash
  lastSyncedAt: number;
  version: number;
}
```

### Authentication Flows

**Local Mode Flow:**
1. User selects "Local Vault" on mode selection screen
2. Enter master password to unlock (or create new vault)
3. Access dashboard with local-only storage

**Cloud Mode - New User Flow:**
1. User selects "Cloud Sync" mode
2. Firebase Auth UI shown (sign up with email/password or Google)
3. After Firebase auth success, prompt for master password creation
4. Create empty vault in Firestore with password hash
5. Set encryption key in memory → redirect to dashboard

**Cloud Mode - Existing User Flow:**
1. User selects "Cloud Sync" mode
2. Firebase Auth UI shown (sign in)
3. After Firebase auth success, check if vault exists
4. Prompt for master password verification
5. Verify hash against Firestore-stored hash
6. Set encryption key in memory → load and decrypt credentials → redirect to dashboard

### Firestore Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /vaults/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## Tech Stack Details

- **UI**: shadcn/ui components (style: "new-york", baseColor: slate)
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: react-hook-form with Zod validation
- **Icons**: lucide-react
- **Animations**: Framer Motion + GSAP
- **Path Alias**: `@/` maps to `./src`
- **Firebase**: Firebase Auth + Firestore for cloud sync

## Build Configuration

- **Vite**: Configured with `base: './'` for relative path deployment
- **Output**: Static files in `dist/` suitable for any static hosting
- **TypeScript**: Strict mode enabled, ES2022 target
- **Plugins**: `kimi-plugin-inspect-react` included for development

## Environment Variables

Firebase configuration (required for cloud sync):
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## Important Notes

- No testing framework is configured
- No CI/CD pipeline configured
- The main App.tsx is large (~1300 lines); new features should be extracted to components when possible
- All encryption happens client-side; losing the master password means data cannot be recovered
- Cloud mode requires Firebase project with Authentication and Firestore enabled
- Firestore security rules must be deployed for cloud mode to work securely
