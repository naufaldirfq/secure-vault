# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SecureVault is a client-side password manager built with React 19, TypeScript, and Vite. All data is stored locally in the browser's localStorage with AES-CBC encryption. There is no backend server.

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
- **Encryption**: AES-CBC via CryptoJS with random IVs
- **Key Derivation**: PBKDF2 with 100,000 iterations, 256-bit keys
- **Storage**: localStorage for encrypted credentials and master password hash; sessionStorage for session state
- **Master Key**: Held in memory only (never persisted); required for all encryption/decryption operations

### Core Services

**EncryptionService** (`src/lib/encryption.ts`)
- Singleton that manages the master encryption key in memory
- Provides `encrypt()`/`decrypt()` for credential fields
- `hashPassword()` for master password hashing

**StorageService** (`src/lib/storage.ts`)
- Singleton for localStorage/sessionStorage operations
- Automatically encrypts sensitive fields (password, apiKey, token, notes) before saving
- Decrypts on load when master key is available

### Data Flow
1. User enters master password → hashed via PBKDF2 → stored in localStorage
2. On unlock, master password sets the encryption key in memory
3. Credentials decrypted on load, encrypted on save
4. Session active flag in sessionStorage determines auth state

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
```

## Tech Stack Details

- **UI**: shadcn/ui components (style: "new-york", baseColor: slate)
- **Styling**: Tailwind CSS with CSS variables for theming
- **Forms**: react-hook-form with Zod validation
- **Icons**: lucide-react
- **Animations**: Framer Motion + GSAP
- **Path Alias**: `@/` maps to `./src`

## Build Configuration

- **Vite**: Configured with `base: './'` for relative path deployment
- **Output**: Static files in `dist/` suitable for any static hosting
- **TypeScript**: Strict mode enabled, ES2022 target
- **Plugins**: `kimi-plugin-inspect-react` included for development

## Important Notes

- No testing framework is configured
- No CI/CD pipeline configured
- The main App.tsx is large (~1200 lines); new features should be extracted to components when possible
- All encryption happens client-side; losing the master password means data cannot be recovered
