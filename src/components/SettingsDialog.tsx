import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cloud, HardDrive, RefreshCw, LogOut,
  ArrowRight, Check, AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { unifiedStorageService } from '@/lib/unifiedStorage';
import { migrationService } from '@/lib/migration';
import { firebaseAuthService } from '@/lib/firebaseAuth';
import type { Credential } from '@/types';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  credentials: Credential[];
  onSync: () => Promise<void>;
  onSignOut: () => void;
  onMigrationComplete: () => void;
}

type MigrationStep = 'confirm' | 'migrating' | 'success' | 'error';

export const SettingsDialog = ({
  isOpen,
  onClose,
  credentials,
  onSync,
  onSignOut,
  onMigrationComplete
}: SettingsDialogProps) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [showMigrationDialog, setShowMigrationDialog] = useState(false);
  const [migrationStep, setMigrationStep] = useState<MigrationStep>('confirm');
  const [migrationError, setMigrationError] = useState('');
  const [migrationDirection, setMigrationDirection] = useState<'local-to-cloud' | 'cloud-to-local'>('local-to-cloud');
  const [clearLocalAfterMigration, setClearLocalAfterMigration] = useState(false);

  const isCloudMode = unifiedStorageService.isCloudMode();
  const isLocalMode = unifiedStorageService.isLocalMode();

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await onSync();
      toast.success('Synced successfully');
    } catch {
      toast.error('Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const startMigration = (direction: 'local-to-cloud' | 'cloud-to-local') => {
    setMigrationDirection(direction);
    setMigrationStep('confirm');
    setShowMigrationDialog(true);
  };

  const executeMigration = async () => {
    setMigrationStep('migrating');

    try {
      let result;

      if (migrationDirection === 'local-to-cloud') {
        result = await migrationService.localToCloud();
      } else {
        result = await migrationService.cloudToLocal();
      }

      if (result.success) {
        setMigrationStep('success');

        if (migrationDirection === 'local-to-cloud') {
          if (clearLocalAfterMigration) {
            migrationService.clearLocalData();
          }
          unifiedStorageService.setMode('cloud');
        } else {
          unifiedStorageService.setMode('local');
        }

        onMigrationComplete();
      } else {
        setMigrationError(result.error || 'Migration failed');
        setMigrationStep('error');
      }
    } catch (error) {
      setMigrationError(error instanceof Error ? error.message : 'Unknown error');
      setMigrationStep('error');
    }
  };

  const handleSignOut = async () => {
    try {
      await firebaseAuthService.signOut();
      unifiedStorageService.setMode('local');
      onSignOut();
      toast.success('Signed out successfully');
    } catch {
      toast.error('Sign out failed');
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="bg-pixel-card border-4 border-pixel-card-border text-pixel-text max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-pixel text-sm">SETTINGS</DialogTitle>
            <DialogDescription className="text-pixel-text-muted font-pixel-alt text-lg">
              Manage your vault settings and storage mode
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Storage Mode Badge */}
            <div className="bg-pixel-bg-dark p-4 border-2 border-pixel-card-border">
              <span className="text-pixel-text-muted font-pixel-alt text-base">Current Storage Mode</span>
              <div className="flex items-center gap-3 mt-2">
                {isCloudMode ? (
                  <>
                    <div className="w-10 h-10 flex items-center justify-center bg-pixel-purple" style={{
                      boxShadow: '-2px 0 0 0 #a855f7, 2px 0 0 0 #a855f7, 0 -2px 0 0 #a855f7, 0 2px 0 0 #a855f7'
                    }}>
                      <Cloud className="w-5 h-5 text-pixel-bg-dark" />
                    </div>
                    <div>
                      <p className="font-pixel text-pixel-text text-sm">Cloud Sync</p>
                      <p className="text-pixel-text-muted font-pixel-alt text-sm">Your vault is synced across devices</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 flex items-center justify-center bg-pixel-cyan" style={{
                      boxShadow: '-2px 0 0 0 #06b6d4, 2px 0 0 0 #06b6d4, 0 -2px 0 0 #06b6d4, 0 2px 0 0 #06b6d4'
                    }}>
                      <HardDrive className="w-5 h-5 text-pixel-bg-dark" />
                    </div>
                    <div>
                      <p className="font-pixel text-pixel-text text-sm">Local Vault</p>
                      <p className="text-pixel-text-muted font-pixel-alt text-sm">Your vault is stored on this device only</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Sync Status */}
            {isCloudMode && (
              <div className="flex items-center justify-between bg-pixel-bg-dark p-4 border-2 border-pixel-card-border">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${isSyncing ? 'bg-pixel-yellow animate-pulse' : 'bg-pixel-green'}`} />
                  <span className="text-pixel-text font-pixel-alt text-lg">
                    {isSyncing ? 'Syncing...' : 'Synced'}
                  </span>
                </div>
                <button
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="px-4 py-2 bg-pixel-card text-pixel-text font-pixel text-xs uppercase tracking-wider transition-all hover:brightness-110 border-2 border-pixel-card-border disabled:opacity-50 flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  Sync Now
                </button>
              </div>
            )}

            {/* Migration Options */}
            <div className="space-y-3">
              <h3 className="font-pixel text-pixel-text text-xs uppercase tracking-wider">Migration</h3>

              {isLocalMode && (
                <button
                  onClick={() => startMigration('local-to-cloud')}
                  className="w-full p-4 bg-pixel-card border-2 border-pixel-card-border text-left transition-all hover:border-pixel-purple flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center bg-pixel-purple/20 group-hover:bg-pixel-purple/40 transition-colors">
                      <Cloud className="w-5 h-5 text-pixel-purple" />
                    </div>
                    <div>
                      <p className="font-pixel text-pixel-text text-sm">Migrate to Cloud</p>
                      <p className="text-pixel-text-muted font-pixel-alt text-sm">Sync your vault across devices</p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-pixel-text-muted group-hover:text-pixel-purple" />
                </button>
              )}

              {isCloudMode && (
                <button
                  onClick={() => startMigration('cloud-to-local')}
                  className="w-full p-4 bg-pixel-card border-2 border-pixel-card-border text-left transition-all hover:border-pixel-cyan flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 flex items-center justify-center bg-pixel-cyan/20 group-hover:bg-pixel-cyan/40 transition-colors">
                      <HardDrive className="w-5 h-5 text-pixel-cyan" />
                    </div>
                    <div>
                      <p className="font-pixel text-pixel-text text-sm">Migrate to Local</p>
                      <p className="text-pixel-text-muted font-pixel-alt text-sm">Store vault on this device only</p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-pixel-text-muted group-hover:text-pixel-cyan" />
                </button>
              )}
            </div>

            {/* Sign Out */}
            {isCloudMode && (
              <button
                onClick={handleSignOut}
                className="w-full p-4 bg-pixel-card border-2 border-pixel-card-border text-left transition-all hover:border-red-500 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center bg-red-500/20 group-hover:bg-red-500/40 transition-colors">
                    <LogOut className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="font-pixel text-pixel-text text-sm">Sign Out</p>
                    <p className="text-pixel-text-muted font-pixel-alt text-sm">Return to local mode</p>
                  </div>
                </div>
              </button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Migration Dialog */}
      <Dialog open={showMigrationDialog} onOpenChange={setShowMigrationDialog}>
        <DialogContent className="bg-pixel-card border-4 border-pixel-card-border text-pixel-text max-w-md">
          <DialogHeader>
            <DialogTitle className="font-pixel text-sm">
              {migrationDirection === 'local-to-cloud' ? 'MIGRATE TO CLOUD' : 'MIGRATE TO LOCAL'}
            </DialogTitle>
          </DialogHeader>

          <AnimatePresence mode="wait">
            {migrationStep === 'confirm' && (
              <motion.div
                key="confirm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 py-4"
              >
                <div className="bg-pixel-bg-dark p-4 border-2 border-pixel-card-border">
                  <p className="text-pixel-text font-pixel-alt text-lg mb-2">
                    Credentials to migrate: <span className="text-pixel-green font-pixel">{credentials.length}</span>
                  </p>
                  <p className="text-pixel-text-muted font-pixel-alt text-base">
                    Your master password will remain the same.
                  </p>
                </div>

                {migrationDirection === 'local-to-cloud' && (
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={clearLocalAfterMigration}
                      onChange={(e) => setClearLocalAfterMigration(e.target.checked)}
                      className="w-5 h-5 accent-pixel-green"
                    />
                    <span className="text-pixel-text font-pixel-alt text-base">
                      Clear local data after migration
                    </span>
                  </label>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowMigrationDialog(false)}
                    className="flex-1 h-12 bg-pixel-card text-pixel-text font-semibold uppercase tracking-wider transition-all hover:brightness-110 border-2 border-pixel-card-border"
                  >
                    <span className="font-pixel text-xs">CANCEL</span>
                  </button>
                  <button
                    onClick={executeMigration}
                    className="flex-1 h-12 bg-pixel-green text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1"
                    style={{
                      boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e, 0 8px 0 0 #16a34a'
                    }}
                  >
                    <span className="font-pixel text-xs">MIGRATE</span>
                  </button>
                </div>
              </motion.div>
            )}

            {migrationStep === 'migrating' && (
              <motion.div
                key="migrating"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-8 text-center"
              >
                <RefreshCw className="w-12 h-12 mx-auto mb-4 text-pixel-green animate-spin" />
                <p className="font-pixel text-pixel-text text-sm">MIGRATING...</p>
              </motion.div>
            )}

            {migrationStep === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-8 text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center bg-pixel-green" style={{
                  boxShadow: '-3px 0 0 0 #22c55e, 3px 0 0 0 #22c55e, 0 -3px 0 0 #22c55e, 0 3px 0 0 #22c55e'
                }}>
                  <Check className="w-8 h-8 text-pixel-bg-dark" />
                </div>
                <p className="font-pixel text-pixel-text text-sm mb-2">MIGRATION COMPLETE</p>
                <p className="text-pixel-text-muted font-pixel-alt text-base">
                  Your vault has been migrated successfully.
                </p>
                <button
                  onClick={() => {
                    setShowMigrationDialog(false);
                    onClose();
                  }}
                  className="mt-6 px-6 py-3 bg-pixel-green text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1"
                  style={{
                    boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e, 0 8px 0 0 #16a34a'
                  }}
                >
                  <span className="font-pixel text-xs">DONE</span>
                </button>
              </motion.div>
            )}

            {migrationStep === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-8 text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center bg-red-500" style={{
                  boxShadow: '-3px 0 0 0 #ef4444, 3px 0 0 0 #ef4444, 0 -3px 0 0 #ef4444, 0 3px 0 0 #ef4444'
                }}>
                  <AlertTriangle className="w-8 h-8 text-white" />
                </div>
                <p className="font-pixel text-pixel-text text-sm mb-2">MIGRATION FAILED</p>
                <p className="text-red-400 font-pixel-alt text-base">{migrationError}</p>
                <button
                  onClick={() => setMigrationStep('confirm')}
                  className="mt-6 px-6 py-3 bg-pixel-card text-pixel-text font-semibold uppercase tracking-wider transition-all hover:brightness-110 border-2 border-pixel-card-border"
                >
                  <span className="font-pixel text-xs">TRY AGAIN</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  );
};
