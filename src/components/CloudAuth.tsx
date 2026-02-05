import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cloud, ArrowLeft, Mail, Lock, Chrome } from 'lucide-react';
import { toast } from 'sonner';
import { firebaseAuthService } from '@/lib/firebaseAuth';
import { unifiedStorageService } from '@/lib/unifiedStorage';

interface CloudAuthProps {
  onBack: () => void;
  onVaultExists: () => void;
  onNewVault: () => void;
}

type AuthTab = 'signin' | 'signup';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

export const CloudAuth = ({ onBack, onVaultExists, onNewVault }: CloudAuthProps) => {
  const [activeTab, setActiveTab] = useState<AuthTab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    if (activeTab === 'signup' && password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (activeTab === 'signup' && password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    try {
      if (activeTab === 'signin') {
        await firebaseAuthService.signInWithEmail(email, password);
        toast.success('Signed in successfully');
      } else {
        await firebaseAuthService.signUpWithEmail(email, password);
        toast.success('Account created successfully');
      }

      // Check if vault exists
      const vaultExists = await unifiedStorageService.hasCloudVault();
      if (vaultExists) {
        onVaultExists();
      } else {
        onNewVault();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);

    try {
      await firebaseAuthService.signInWithGoogle();
      toast.success('Signed in with Google');

      // Check if vault exists
      const vaultExists = await unifiedStorageService.hasCloudVault();
      if (vaultExists) {
        onVaultExists();
      } else {
        onNewVault();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google sign-in failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className="min-h-screen pixel-grid-bg flex items-center justify-center p-6"
      initial="initial"
      animate="animate"
      exit="exit"
      variants={fadeIn}
    >
      <div className="w-full max-w-md">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-pixel-text-muted hover:text-pixel-text transition-colors font-pixel-alt text-lg"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Mode Selection
        </button>

        {/* Auth Card */}
        <div className="bg-pixel-card p-8" style={{
          boxShadow: '-6px 0 0 0 #3a4055, 6px 0 0 0 #3a4055, 0 -6px 0 0 #3a4055, 0 6px 0 0 #3a4055'
        }}>
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-pixel-purple" style={{
              boxShadow: '-4px 0 0 0 #a855f7, 4px 0 0 0 #a855f7, 0 -4px 0 0 #a855f7, 0 4px 0 0 #a855f7'
            }}>
              <Cloud className="w-10 h-10 text-pixel-bg-dark" />
            </div>
            <h2 className="text-xl font-pixel text-pixel-text mb-4 leading-relaxed">
              CLOUD SYNC
            </h2>
            <p className="text-pixel-text-muted font-pixel-alt text-xl">
              Sign in to sync your vault across devices
            </p>
          </div>

          {/* Tabs */}
          <div className="flex mb-6">
            <button
              onClick={() => setActiveTab('signin')}
              className={`flex-1 py-3 font-pixel text-xs uppercase tracking-wider transition-all ${
                activeTab === 'signin'
                  ? 'bg-pixel-purple text-pixel-bg-dark'
                  : 'bg-pixel-card text-pixel-text border-2 border-pixel-card-border'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('signup')}
              className={`flex-1 py-3 font-pixel text-xs uppercase tracking-wider transition-all ${
                activeTab === 'signup'
                  ? 'bg-pixel-purple text-pixel-bg-dark'
                  : 'bg-pixel-card text-pixel-text border-2 border-pixel-card-border'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Email/Password Form */}
          <form onSubmit={handleEmailAuth} className="space-y-5">
            <div className="space-y-3">
              <label className="text-pixel-text font-pixel-alt text-lg flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 px-4 bg-pixel-bg-dark border-4 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted outline-none focus:border-pixel-purple font-pixel-alt text-lg"
              />
            </div>

            <div className="space-y-3">
              <label className="text-pixel-text font-pixel-alt text-lg flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Password
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 px-4 bg-pixel-bg-dark border-4 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted outline-none focus:border-pixel-purple font-pixel-alt text-lg"
              />
            </div>

            {activeTab === 'signup' && (
              <div className="space-y-3">
                <label className="text-pixel-text font-pixel-alt text-lg flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Confirm Password
                </label>
                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-12 px-4 bg-pixel-bg-dark border-4 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted outline-none focus:border-pixel-purple font-pixel-alt text-lg"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 mt-4 bg-pixel-purple text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                boxShadow: '-4px 0 0 0 #a855f7, 4px 0 0 0 #a855f7, 0 -4px 0 0 #a855f7, 0 4px 0 0 #a855f7, 0 8px 0 0 #9333ea'
              }}
            >
              <span className="font-pixel text-xs">
                {isLoading ? 'LOADING...' : activeTab === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}
              </span>
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-pixel-card-border" />
            <span className="text-pixel-text-muted font-pixel-alt text-sm">OR</span>
            <div className="flex-1 h-px bg-pixel-card-border" />
          </div>

          {/* Google Sign In */}
          <button
            onClick={handleGoogleAuth}
            disabled={isLoading}
            className="w-full h-12 bg-pixel-card text-pixel-text font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1 border-2 border-pixel-card-border flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Chrome className="w-5 h-5" />
            <span className="font-pixel text-xs">Sign in with Google</span>
          </button>
        </div>

        {/* Security Note */}
        <p className="text-center text-pixel-text-muted font-pixel-alt text-base mt-6">
          <span className="text-pixel-green">🔒</span> Your vault data is encrypted before leaving your device.
        </p>
      </div>
    </motion.div>
  );
};
