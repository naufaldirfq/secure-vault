# Security & Privacy Policy

## Zero-Knowledge Architecture

SecureVault is built on a **zero-knowledge architecture**. This means the app developer (and any service provider) cannot access your unencrypted data — even if we wanted to.

## What We Can and Cannot See

### As the Firebase Admin, I Can See:

```json
{
  "encryptedCredentials": "U2FsdGVkX1+vupppZksvRf5pq5g5XjFRIipRkwB0K1Y96Qsv2L...",
  "masterPasswordHash": "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
  "lastSyncedAt": "2025-01-30T10:30:00Z",
  "version": 1
}
```

That's it. Encrypted blobs and password hashes. No readable passwords, no API keys, no secrets.

### What I Cannot See:

- Your actual passwords
- Your API keys
- Your secure notes
- Your master password
- Anything in plaintext

## How It Works

### 1. Client-Side Encryption

All encryption happens in **your browser** before data leaves your device:

```
Your Credential
      ↓
AES-256-CBC Encryption (using your master password)
      ↓
Encrypted Blob
      ↓
Sent to Firebase
```

### 2. Master Password Never Leaves Your Device

- Your master password is held in memory only while using the app
- It's never sent to Firebase, never logged, never stored
- Without it, the encrypted data is mathematically unbreakable

### 3. Firebase Only Stores Encrypted Data

The Firebase database contains only:
- Encrypted credential blobs
- PBKDF2 hash of your master password (for verification)
- Sync timestamps

## Verification Steps

You can verify these security claims yourself:

### Method 1: Browser DevTools

1. Open SecureVault in your browser
2. Press `F12` to open DevTools → Network tab
3. Sign in and add a credential
4. Look for Firestore requests (they contain `/vaults/` in the URL)
5. Inspect the request payload — you'll see only encrypted strings, never plaintext passwords

### Method 2: Audit the Source Code

All code is open source and auditable:

```bash
git clone https://github.com/naufaldirfq/secure-vault.git
cd secure-vault
```

Key files to review:

- `src/lib/encryption.ts` — Client-side AES-256-CBC encryption
- `src/lib/cloudStorage.ts` — What gets sent to Firebase
- `src/lib/firebase.ts` — Firebase configuration (no encryption keys)
- `firestore.rules` — Database access rules

### Method 3: Use Local Mode

If you don't trust the cloud at all:

1. Select **"Local Vault"** on first launch
2. Your data stays entirely on your device
3. No Firebase, no cloud sync, no admin access

## The Two-Secret Problem

Accessing your vault requires **both** of these secrets:

| Secret | Storage | Who Has Access |
|--------|---------|----------------|
| Firebase Auth (Google/Email) | Firebase Auth servers | You + Firebase |
| Master Password | Your memory only | You only |

**Even with full database access, your credentials remain encrypted** because the master password (the encryption key) never leaves your device.

## Technical Specifications

### Encryption
- **Algorithm**: AES-256-CBC
- **Key Derivation**: PBKDF2 with 100,000 iterations
- **Key Size**: 256-bit
- **IV**: Random 16-byte IV for each encryption operation

### Security Features
- **Timing-safe comparison**: Prevents timing attacks on password verification
- **Rate limiting**: 5 failed attempts triggers 5-minute lockout
- **Maximum password length**: 128 characters (DoS protection)
- **Concurrency control**: Prevents race conditions in storage operations

## What If...

### ...The Firebase Admin Wants to Access My Data?

They would need your master password, which:
- Is never transmitted to Firebase
- Is never stored anywhere
- Exists only in your browser's memory while you're using the app

Without it, decrypting your data is computationally infeasible.

### ...Firebase Gets Hacked?

Attackers would get encrypted blobs and password hashes. The encrypted data is protected by AES-256, and the password hashes use PBKDF2 with 100,000 iterations — both are designed to resist brute-force attacks.

### ...I Forget My Master Password?

**Your data is unrecoverable.** This is the trade-off of true zero-knowledge encryption. There is no "password reset" because we don't have your password or any way to decrypt your data.

### ...I Want to Verify the Code?

The entire application is open source. You can:
1. Clone the repository
2. Review the encryption implementation
3. Build and run it locally
4. Verify the Firebase configuration contains no backdoors

## Responsible Disclosure

If you discover a security vulnerability, please:

1. **Do not** open a public issue
2. Email the maintainer directly with details
3. Allow reasonable time for a fix before public disclosure

## Trust but Verify

Don't just take our word for it. The security claims above are verifiable through:
- Source code audit
- Browser network inspection
- Security researcher review
- Local-only mode (no cloud at all)

---

**Remember**: In Local Mode, your data never leaves your device. In Cloud Mode, only encrypted data leaves your device. Either way, your secrets remain yours alone.
