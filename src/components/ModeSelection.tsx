import { motion } from 'framer-motion';
import { Shield, Cloud, HardDrive } from 'lucide-react';

interface ModeSelectionProps {
  onSelectLocal: () => void;
  onSelectCloud: () => void;
}

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

export const ModeSelection = ({ onSelectLocal, onSelectCloud }: ModeSelectionProps) => {
  return (
    <motion.div
      className="min-h-screen pixel-grid-bg flex items-center justify-center p-6"
      initial="initial"
      animate="animate"
      exit="exit"
      variants={fadeIn}
    >
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-pixel-green" style={{
            boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e'
          }}>
            <Shield className="w-10 h-10 text-pixel-bg-dark" />
          </div>
          <h1 className="text-2xl font-pixel text-pixel-text mb-4 leading-relaxed">
            CHOOSE STORAGE MODE
          </h1>
          <p className="text-pixel-text-muted font-pixel-alt text-xl">
            Select how you want to store your encrypted vault
          </p>
        </div>

        {/* Mode Options */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Local Mode */}
          <button
            onClick={onSelectLocal}
            className="group bg-pixel-card p-8 text-left transition-all hover:brightness-110"
            style={{
              boxShadow: '-4px 0 0 0 #3a4055, 4px 0 0 0 #3a4055, 0 -4px 0 0 #3a4055, 0 4px 0 0 #3a4055'
            }}
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 flex items-center justify-center bg-pixel-cyan group-hover:bg-pixel-cyan/80 transition-colors" style={{
                boxShadow: '-3px 0 0 0 #06b6d4, 3px 0 0 0 #06b6d4, 0 -3px 0 0 #06b6d4, 0 3px 0 0 #06b6d4'
              }}>
                <HardDrive className="w-8 h-8 text-pixel-bg-dark" />
              </div>
              <div>
                <h2 className="text-lg font-pixel text-pixel-text">LOCAL VAULT</h2>
                <span className="text-pixel-text-muted font-pixel-alt text-sm">Store on this device only</span>
              </div>
            </div>
            <ul className="space-y-3 text-pixel-text-muted font-pixel-alt text-lg">
              <li className="flex items-center gap-2">
                <span className="text-pixel-green">✓</span> Data never leaves your device
              </li>
              <li className="flex items-center gap-2">
                <span className="text-pixel-green">✓</span> No account required
              </li>
              <li className="flex items-center gap-2">
                <span className="text-pixel-green">✓</span> Works offline
              </li>
              <li className="flex items-center gap-2">
                <span className="text-pixel-yellow">!</span> No backup if device is lost
              </li>
            </ul>
          </button>

          {/* Cloud Mode */}
          <button
            onClick={onSelectCloud}
            className="group bg-pixel-card p-8 text-left transition-all hover:brightness-110"
            style={{
              boxShadow: '-4px 0 0 0 #3a4055, 4px 0 0 0 #3a4055, 0 -4px 0 0 #3a4055, 0 4px 0 0 #3a4055'
            }}
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 flex items-center justify-center bg-pixel-purple group-hover:bg-pixel-purple/80 transition-colors" style={{
                boxShadow: '-3px 0 0 0 #a855f7, 3px 0 0 0 #a855f7, 0 -3px 0 0 #a855f7, 0 3px 0 0 #a855f7'
              }}>
                <Cloud className="w-8 h-8 text-pixel-bg-dark" />
              </div>
              <div>
                <h2 className="text-lg font-pixel text-pixel-text">CLOUD SYNC</h2>
                <span className="text-pixel-text-muted font-pixel-alt text-sm">Sync across all devices</span>
              </div>
            </div>
            <ul className="space-y-3 text-pixel-text-muted font-pixel-alt text-lg">
              <li className="flex items-center gap-2">
                <span className="text-pixel-green">✓</span> Access from any device
              </li>
              <li className="flex items-center gap-2">
                <span className="text-pixel-green">✓</span> Automatic backup & sync
              </li>
              <li className="flex items-center gap-2">
                <span className="text-pixel-green">✓</span> Same encryption, zero knowledge
              </li>
              <li className="flex items-center gap-2">
                <span className="text-pixel-yellow">!</span> Requires internet connection
              </li>
            </ul>
          </button>
        </div>

        {/* Security Note */}
        <p className="text-center text-pixel-text-muted font-pixel-alt text-base mt-8">
          <span className="text-pixel-green">🔒</span> Both modes use the same client-side encryption.
          Your master password is never sent to any server.
        </p>
      </div>
    </motion.div>
  );
};
