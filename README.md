# 🔒 SecureVault

A client-side password manager with a retro pixel-art aesthetic. All data is encrypted locally in your browser using AES-CBC encryption with PBKDF2 key derivation. No backend server, no data leaves your device.

![Pixel Art UI](https://img.shields.io/badge/UI-Pixel%20Art-4ade80?style=flat-square)
![Encryption](https://img.shields.io/badge/Encryption-AES--CBC-22d3ee?style=flat-square)
![Storage](https://img.shields.io/badge/Storage-Local%20Only-c084fc?style=flat-square)

## ✨ Features

- **🔐 Secure Encryption**: AES-CBC encryption with PBKDF2 key derivation (100,000 iterations, 256-bit keys)
- **💾 Local Storage**: All data stored in browser's localStorage - no cloud, no servers
- **🎮 Pixel Art UI**: Retro gaming aesthetic with pixel borders, chunky buttons, and nostalgic colors
- **📝 Multiple Credential Types**: Store passwords, API keys, tokens, and secure notes
- **🔑 Password Generator**: Generate strong passwords with customizable options
- **🔍 Search & Filter**: Quickly find credentials by title or filter by category
- **📊 Dashboard Stats**: Visual overview of your credential inventory
- **⚡ Copy to Clipboard**: One-click copying of usernames, passwords, and keys
- **👁️ Show/Hide**: Toggle visibility for sensitive data

## 🎨 Design

SecureVault features a unique retro pixel-art design inspired by 8-bit gaming:

- **Color Palette**: Deep charcoal background (`#1a1c2c`) with bright pixel green accent (`#4ade80`)
- **Typography**: "Press Start 2P" for headers, "VT323" for labels, Inter for body text
- **UI Elements**: Chunky pixel borders using box-shadow technique instead of border-radius
- **Grid Background**: Subtle 32px grid pattern for authentic retro feel
- **3D Buttons**: Pressable buttons with depth shadows that compress on click

```
┌─────────────────────────────────────┐
│  🔒 SECUREVAULT              [+]    │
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

- **Master Password**: Hashed using PBKDF2 with 100,000 iterations before storage
- **Encryption Key**: Derived from master password, held in memory only (never persisted)
- **Data Encryption**: All sensitive fields (passwords, API keys, tokens, notes) encrypted with AES-CBC using random IVs
- **Session Management**: Session state tracked in sessionStorage; master key cleared on logout
- **No Recovery**: Losing your master password means data cannot be recovered - there is no backdoor

## 🚀 Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom pixel theme
- **UI Components**: shadcn/ui (customized for pixel aesthetic)
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Fonts**: Press Start 2P, VT323 (Google Fonts)

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/naufaldirfq/secure-vault.git
cd secure-vault

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🏗️ Project Structure

```
secure-vault/
├── src/
│   ├── components/ui/     # shadcn/ui components (pixel-styled)
│   ├── lib/
│   │   ├── encryption.ts  # AES-CBC encryption service
│   │   ├── storage.ts     # localStorage operations
│   │   └── passwordGenerator.ts
│   ├── types/             # TypeScript type definitions
│   ├── App.tsx            # Main app with pixel UI
│   ├── App.css            # Pixel theme styles
│   └── index.css          # Global styles & fonts
├── public/                # Static assets
└── dist/                  # Production build
```

## 🔧 Development

```bash
# Run dev server
npm run dev

# Run linter
npm run lint

# Preview production build
npm run preview
```

## ⚠️ Important Notes

- **No Backend**: This is a client-side only application. All data is stored locally.
- **Master Password**: If you forget your master password, your data is unrecoverable.
- **Browser Storage**: Clearing browser data will delete your vault. Consider exporting backups.
- **Single Device**: Data does not sync between devices (by design, for security).

## 📝 License

MIT License - feel free to use, modify, and distribute.

## 🙏 Credits

- Fonts: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) & [VT323](https://fonts.google.com/specimen/VT323) by Google Fonts
- UI Components: [shadcn/ui](https://ui.shadcn.com/)
- Icons: [Lucide](https://lucide.dev/)

---

Made with 💚 and pixels.
