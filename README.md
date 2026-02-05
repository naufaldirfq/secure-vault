# 🔒 SecureVault

A client-side password manager with a retro pixel-art aesthetic. All data is encrypted locally using AES-CBC encryption before being stored either in your browser's localStorage or synced to Firebase Firestore. Zero-knowledge architecture means no one, not even the cloud provider, can access your unencrypted data.

![Pixel Art UI](https://img.shields.io/badge/UI-Pixel%20Art-4ade80?style=flat-square)
![Encryption](https://img.shields.io/badge/Encryption-AES--CBC-22d3ee?style=flat-square)
![Storage](https://img.shields.io/badge/Storage-Local%20%7C%20Cloud-c084fc?style=flat-square)
![Sync](https://img.shields.io/badge/Sync-Cross--Device-f472b6?style=flat-square)

> 🔐 **Zero-Knowledge Architecture**: Even the app admin cannot access your credentials. See [SECURITY.md](./SECURITY.md) for details and verification steps.

## ✨ Features

- **🔐 Secure Encryption**: AES-CBC encryption with PBKDF2 key derivation (100,000 iterations, 256-bit keys)
- **💾 Flexible Storage**: Choose between local-only storage or cloud sync with Firebase
- **☁️ Cloud Sync**: Sync encrypted vault across all your devices (optional)
- **🔑 Multiple Auth Options**: Google OAuth or email/password for cloud mode
- **🎮 Pixel Art UI**: Retro gaming aesthetic with pixel borders, chunky buttons, and nostalgic colors
- **📝 Multiple Credential Types**: Store passwords, API keys, tokens, and secure notes
- **🔑 Password Generator**: Generate strong passwords with customizable options
- **🔍 Search & Filter**: Quickly find credentials by title or filter by category
- **📊 Dashboard Stats**: Visual overview of your credential inventory
- **⚡ Copy to Clipboard**: One-click copying of usernames, passwords, and keys
- **👁️ Show/Hide**: Toggle visibility for sensitive data
- **🔄 Migration**: Easily move vault between local and cloud storage

## 🎨 Design

SecureVault features a unique retro pixel-art design inspired by 8-bit gaming:

- **Color Palette**: Deep charcoal background (`#1a1c2c`) with bright pixel green accent (`#4ade80`)
- **Typography**: "Press Start 2P" for headers, "VT323" for labels, Inter for body text
- **UI Elements**: Chunky pixel borders using box-shadow technique instead of border-radius
- **Grid Background**: Subtle 32px grid pattern for authentic retro feel
- **3D Buttons**: Pressable buttons with depth shadows that compress on click

```
┌─────────────────────────────────────┐
│  🔒 SECUREVAULT      [⚙️] [🔄] [👤] │
├─────────────────────────────────────┤
│ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐   │
│ │ 12  │ │  5  │ │  3  │ │  8  │   │
│ │PASS │ │ API │ │TOKEN│ │ NOTE│   │
│ └─────┘ └─────┘ └─────┘ └─────┘   │
├─────────────────────────────────────┤
│ [ALL] [PASS] [API] [TOKEN] [NOTE]   │
├─────────────────────────────────────┤
│ ┌───────────────────────────────┐   │
│ │ 🐦 Twitter                    │   │
│ │ user@example.com      [COPY]  │   │
│ └───────────────────────────────┘   │
└─────────────────────────────────────┘
```

## 🛡️ Security Model

**📖 Detailed security documentation available in [SECURITY.md](./SECURITY.md)**

### Zero-Knowledge Architecture

SecureVault uses a **zero-knowledge architecture** — the app developer (and Firebase admin) cannot access your unencrypted data, even with full database access.

**What the admin can see:**
```json
{
  "encryptedCredentials": "U2FsdGVkX1+vupppZksvRf5pq5g5XjFRIipRkwB0K1Y96Qsv2L...",
  "masterPasswordHash": "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8"
}
```

**What the admin cannot see:** Your passwords, API keys, notes, or master password.

### How It Works

1. **Client-Side Encryption**: All data is encrypted with AES-256-CBC in your browser **before** sending to Firebase
2. **Master Password Never Leaves**: Your encryption key (master password) stays in memory only — never transmitted or stored
3. **Encrypted at Rest**: Firestore only contains encrypted blobs that are useless without your master password

### Encryption Details
- **Algorithm**: AES-256-CBC with random IVs
- **Key Derivation**: PBKDF2 with 100,000 iterations
- **Timing Attack Protection**: Constant-time password comparison
- **Rate Limiting**: 5 failed attempts triggers 5-minute lockout

### Storage Modes

**Local Mode:**
- All data stored in browser's localStorage
- No account required, works offline
- Data never leaves your device

**Cloud Sync Mode:**
- Encrypted data synced to Firebase Firestore
- Firebase Auth provides identity only (not encryption access)
- Master password still required to decrypt
- Cross-device access with same encryption

### Verification

You can verify these security claims:
1. **Inspect Network Traffic**: Open DevTools (F12) → Network tab → observe encrypted payloads
2. **Audit Source Code**: All encryption code is open source in `src/lib/encryption.ts`
3. **Use Local Mode**: No data ever leaves your device

See [SECURITY.md](./SECURITY.md) for complete verification steps.

## 🚀 Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom pixel theme
- **UI Components**: shadcn/ui (customized for pixel aesthetic)
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Fonts**: Press Start 2P, VT323 (Google Fonts)
- **Cloud Backend**: Firebase Auth + Firestore
- **Encryption**: CryptoJS (AES-CBC, PBKDF2)
- **Security**: Timing-safe comparison, rate limiting, concurrency control

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/naufaldirfq/secure-vault.git
cd secure-vault

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your Firebase configuration (for cloud sync)

# Start development server
npm run dev

# Build for production
npm run build
```

## 🔧 Firebase Setup (for Cloud Sync)

To enable cloud synchronization:

1. **Create Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create a new project

2. **Enable Authentication**:
   - Go to Authentication → Sign-in method
   - Enable "Email/Password" and "Google" providers

3. **Set up Firestore**:
   - Go to Firestore Database → Create database
   - Start in production mode
   - Choose a region close to your users

4. **Deploy Security Rules**:
   ```bash
   firebase deploy --only firestore:rules
   ```

5. **Configure Environment Variables**:
   - Go to Project Settings → General
   - Copy Firebase SDK config
   - Paste into `.env` file

## 🏗️ Project Structure

```
secure-vault/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui components (pixel-styled)
│   │   ├── ModeSelection.tsx    # Storage mode selection screen
│   │   ├── CloudAuth.tsx        # Firebase authentication UI
│   │   └── SettingsDialog.tsx   # Settings and migration UI
│   ├── lib/
│   │   ├── encryption.ts        # AES-CBC encryption service
│   │   ├── storage.ts           # localStorage operations
│   │   ├── firebase.ts          # Firebase initialization
│   │   ├── firebaseAuth.ts      # Firebase Auth operations
│   │   ├── cloudStorage.ts      # Firestore operations
│   │   ├── unifiedStorage.ts    # Local/cloud abstraction layer
│   │   ├── migration.ts         # Migration between storage modes
│   │   └── passwordGenerator.ts
│   ├── types/                   # TypeScript type definitions
│   ├── App.tsx                  # Main app with auth flows
│   ├── App.css                  # Pixel theme styles
│   └── index.css                # Global styles & fonts
├── public/                      # Static assets
├── dist/                        # Production build
├── firebase.json                # Firebase configuration
├── firestore.rules              # Firestore security rules
└── .env.example                 # Environment variables template
```

## 🔄 Usage Flow

### Local Vault Mode
1. Select "Local Vault" on first launch
2. Create a master password
3. Start adding credentials
4. Data stays on this device only

### Cloud Sync Mode
1. Select "Cloud Sync" on first launch
2. Sign in with Google or create email/password account
3. Create a master password (this encrypts your data)
4. Add credentials - they sync automatically
5. On another device: sign in with same account, enter master password
6. Access your vault from anywhere

### Migration
1. Open Settings (gear icon in dashboard)
2. Click "Migrate to Cloud" (local mode) or "Migrate to Local" (cloud mode)
3. Confirm the migration
4. Your data is transferred while maintaining encryption

## 🛠️ Development

```bash
# Run dev server
npm run dev

# Run linter
npm run lint

# Preview production build
npm run preview

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

## ⚠️ Important Notes

- **Master Password**: If you forget your master password, your data is unrecoverable. This is the trade-off of true zero-knowledge encryption. [Learn more](./SECURITY.md#what-if)
- **Local Mode**: Clearing browser data will delete your local vault. Export backups manually.
- **Cloud Mode**: Credentials are encrypted with AES-256 before leaving your device. Requires internet connection.
- **Cross-Device**: Cloud sync uses Firebase Auth for identity and Firestore for encrypted storage.
- **Privacy**: Even the Firebase admin cannot access your credentials. See [SECURITY.md](./SECURITY.md) for proof.
- **Verification**: You can verify the encryption by inspecting network traffic in DevTools. See [verification steps](./SECURITY.md#verification-steps).

## 🔐 Firestore Security Rules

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

## 📝 License

MIT License - feel free to use, modify, and distribute.

## 🙏 Credits

- Fonts: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) & [VT323](https://fonts.google.com/specimen/VT323) by Google Fonts
- UI Components: [shadcn/ui](https://ui.shadcn.com/)
- Icons: [Lucide](https://lucide.dev/)
- Firebase: [Firebase](https://firebase.google.com/)

---

## 🔒 Security First

Don't trust, verify. Review the code, inspect the network traffic, or use Local Mode. Your credentials belong to you alone.

**📖 Read the full [Security Documentation](./SECURITY.md)**

---

Made with 💚 and pixels.
