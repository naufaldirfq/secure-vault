import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Lock, Key, Star,
  Plus, Search, Eye, EyeOff, Copy, Trash2, Edit2,
  LogOut, Cloud, Check,
  RefreshCw, Sparkles
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';
import type { Credential, CredentialCategory, ViewMode } from '@/types';
import { encryptionService } from '@/lib/encryption';
import { storageService } from '@/lib/storage';
import {
  generatePassword,
  generateApiKey,
  generateToken,
  calculatePasswordStrength,
  getPasswordStrengthLabel
} from '@/lib/passwordGenerator';
import './App.css';

// Animation variants
const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

// Auth Page Component
interface AuthPageProps {
  isSetup: boolean;
  masterPassword: string;
  setMasterPassword: (password: string) => void;
  confirmPassword: string;
  setConfirmPassword: (password: string) => void;
  onSubmit: () => void;
}

const AuthPage = ({ isSetup, masterPassword, setMasterPassword, confirmPassword, setConfirmPassword, onSubmit }: AuthPageProps) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSubmit();
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    setMasterPassword(e.target.value);
  };

  const handleConfirmChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    setConfirmPassword(e.target.value);
  };

  return (
    <div className="min-h-screen pixel-grid-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Pixel Card */}
        <div className="bg-pixel-card p-8" style={{
          boxShadow: '-6px 0 0 0 #3a4055, 6px 0 0 0 #3a4055, 0 -6px 0 0 #3a4055, 0 6px 0 0 #3a4055'
        }}>
          <div className="text-center mb-8">
            {/* Pixel Icon Box */}
            <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-pixel-green" style={{
              boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e'
            }}>
              <Shield className="w-10 h-10 text-pixel-bg-dark" />
            </div>
            <h2 className="text-xl font-pixel text-pixel-text mb-4 leading-relaxed">
              {isSetup ? 'WELCOME BACK' : 'CREATE VAULT'}
            </h2>
            <p className="text-pixel-text-muted font-pixel-alt text-xl">
              {isSetup
                ? 'Enter master password to unlock'
                : 'Set up a master password to secure your data'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <Label className="text-pixel-text font-pixel-alt text-lg">Master Password</Label>
              <input
                type="password"
                placeholder="Enter your master password"
                value={masterPassword}
                onChange={handlePasswordChange}
                autoComplete="off"
                className="w-full h-12 px-4 bg-pixel-bg-dark border-4 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted outline-none focus:border-pixel-green font-pixel-alt text-lg"
              />
            </div>
            {!isSetup && (
              <div className="space-y-3">
                <Label className="text-pixel-text font-pixel-alt text-lg">Confirm Password</Label>
                <input
                  type="password"
                  placeholder="Confirm your master password"
                  value={confirmPassword}
                  onChange={handleConfirmChange}
                  autoComplete="off"
                  className="w-full h-12 px-4 bg-pixel-bg-dark border-4 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted outline-none focus:border-pixel-green font-pixel-alt text-lg"
                />
              </div>
            )}
            <button
              type="submit"
              className="w-full h-12 mt-4 bg-pixel-green text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1"
              style={{
                boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e, 0 8px 0 0 #16a34a'
              }}
            >
              <span className="font-pixel text-xs">
                {isSetup ? 'UNLOCK VAULT' : 'CREATE VAULT'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Helper function for category icon
const getCategoryIcon = (category: CredentialCategory) => {
  switch (category) {
    case 'password': return <Lock className="w-4 h-4" />;
    case 'api-key': return <Key className="w-4 h-4" />;
    case 'token': return <Shield className="w-4 h-4" />;
    case 'note': return <Sparkles className="w-4 h-4" />;
    default: return <Star className="w-4 h-4" />;
  }
};

// Helper function for category badge class
const getCategoryBadgeClass = (category: CredentialCategory) => {
  switch (category) {
    case 'password': return 'pixel-badge-password';
    case 'api-key': return 'pixel-badge-api-key';
    case 'token': return 'pixel-badge-token';
    case 'note': return 'pixel-badge-note';
    default: return 'pixel-badge-other';
  }
};

// Helper function for stat card class
const getStatCardClass = (index: number) => {
  switch (index) {
    case 0: return 'pixel-stat-total';
    case 1: return 'pixel-stat-password';
    case 2: return 'pixel-stat-api';
    case 3: return 'pixel-stat-token';
    default: return 'pixel-stat-total';
  }
};

// Dashboard Component
interface DashboardProps {
  credentials: Credential[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: CredentialCategory | 'all';
  setSelectedCategory: (category: CredentialCategory | 'all') => void;
  onLogout: () => void;
  filteredCredentials: Credential[];
  showPassword: Record<string, boolean>;
  togglePasswordVisibility: (id: string) => void;
  copyToClipboard: (text: string, label: string) => void;
  onEditCredential: (credential: Credential) => void;
  onDeleteCredential: (id: string) => void;
  onAddCredential: () => void;
  // Dialog props
  isAddDialogOpen: boolean;
  setIsAddDialogOpen: (open: boolean) => void;
  isGeneratorOpen: boolean;
  setIsGeneratorOpen: (open: boolean) => void;
  editingCredential: Credential | null;
  resetForm: () => void;
  // Form props
  formData: {
    title: string;
    username: string;
    password: string;
    apiKey: string;
    token: string;
    notes: string;
    category: CredentialCategory;
  };
  setFormData: (data: { title: string; username: string; password: string; apiKey: string; token: string; notes: string; category: CredentialCategory }) => void;
  handleAddCredential: () => void;
  // Generator props
  generatorOptions: {
    length: number;
    includeUppercase: boolean;
    includeLowercase: boolean;
    includeNumbers: boolean;
    includeSymbols: boolean;
  };
  setGeneratorOptions: (opts: { length: number; includeUppercase: boolean; includeLowercase: boolean; includeNumbers: boolean; includeSymbols: boolean } | ((prev: { length: number; includeUppercase: boolean; includeLowercase: boolean; includeNumbers: boolean; includeSymbols: boolean }) => { length: number; includeUppercase: boolean; includeLowercase: boolean; includeNumbers: boolean; includeSymbols: boolean })) => void;
  generatedPassword: string;
  generateNewPassword: () => void;
  applyGeneratedPassword: () => void;
}

const Dashboard = ({
  credentials,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  onLogout,
  filteredCredentials,
  showPassword,
  togglePasswordVisibility,
  copyToClipboard,
  onEditCredential,
  onDeleteCredential,
  onAddCredential,
  isAddDialogOpen,
  setIsAddDialogOpen,
  isGeneratorOpen,
  setIsGeneratorOpen,
  editingCredential,
  resetForm,
  formData,
  setFormData,
  handleAddCredential,
  generatorOptions,
  setGeneratorOptions,
  generatedPassword,
  generateNewPassword,
  applyGeneratedPassword
}: DashboardProps) => {
  const stats = [
    { label: 'TOTAL', value: credentials.length, Icon: Shield },
    { label: 'PASSWORDS', value: credentials.filter(c => c.category === 'password').length, Icon: Lock },
    { label: 'API KEYS', value: credentials.filter(c => c.category === 'api-key').length, Icon: Key },
    { label: 'TOKENS', value: credentials.filter(c => c.category === 'token').length, Icon: Cloud },
  ];

  return (
    <motion.div
      className="min-h-screen pixel-grid-bg"
      initial="initial"
      animate="animate"
      exit="exit"
      variants={fadeIn}
    >
      {/* Header */}
      <header className="sticky top-0 z-40 bg-pixel-bg/95 border-b-4 border-pixel-card-border backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 flex items-center justify-center bg-pixel-green" style={{
                boxShadow: '-3px 0 0 0 #22c55e, 3px 0 0 0 #22c55e, 0 -3px 0 0 #22c55e, 0 3px 0 0 #22c55e'
              }}>
                <Shield className="w-6 h-6 text-pixel-bg-dark" />
              </div>
              <span className="text-lg font-pixel text-pixel-text hidden sm:block tracking-wider">SECUREVAULT</span>
            </div>

            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pixel-text-muted" />
                <Input
                  placeholder="Search credentials..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted font-pixel-alt text-lg"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsGeneratorOpen(true)}
                className="w-12 h-12 flex items-center justify-center bg-pixel-card border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text transition-colors"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                onClick={onLogout}
                className="w-12 h-12 flex items-center justify-center bg-pixel-card border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 ${getStatCardClass(index)}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 flex items-center justify-center bg-pixel-bg-dark" style={{
                  boxShadow: '-2px 0 0 0 #3a4055, 2px 0 0 0 #3a4055, 0 -2px 0 0 #3a4055, 0 2px 0 0 #3a4055'
                }}>
                  <stat.Icon className="w-6 h-6 text-pixel-text" />
                </div>
                <div>
                  <p className="text-2xl font-pixel text-pixel-text">{stat.value}</p>
                  <p className="text-pixel-text-muted font-pixel-alt text-lg">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Filters and Add */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex gap-3 overflow-x-auto pb-2">
            {(['all', 'password', 'api-key', 'token', 'note', 'other'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 font-pixel text-xs uppercase tracking-wider transition-all ${
                  selectedCategory === cat
                    ? 'bg-pixel-green text-pixel-bg-dark'
                    : 'bg-pixel-card text-pixel-text border-2 border-pixel-card-border hover:border-pixel-text-muted'
                }`}
              >
                {cat === 'all' ? 'ALL' : cat.replace('-', ' ').toUpperCase()}
              </button>
            ))}
          </div>
          <button
            onClick={onAddCredential}
            className="px-6 py-3 bg-pixel-green text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1 flex items-center gap-2"
            style={{
              boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e, 0 8px 0 0 #16a34a'
            }}
          >
            <Plus className="w-4 h-4" />
            <span className="font-pixel text-xs">ADD</span>
          </button>
        </div>

        {/* Credentials Grid */}
        {filteredCredentials.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 flex items-center justify-center bg-pixel-card" style={{
              boxShadow: '-4px 0 0 0 #3a4055, 4px 0 0 0 #3a4055, 0 -4px 0 0 #3a4055, 0 4px 0 0 #3a4055'
            }}>
              <Shield className="w-12 h-12 text-pixel-text-muted" />
            </div>
            <h3 className="text-lg font-pixel text-pixel-text mb-4">NO CREDENTIALS FOUND</h3>
            <p className="text-pixel-text-muted font-pixel-alt text-xl mb-8">Add your first credential to get started</p>
            <button
              onClick={onAddCredential}
              className="px-6 py-3 bg-pixel-green text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1"
              style={{
                boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e, 0 8px 0 0 #16a34a'
              }}
            >
              <span className="font-pixel text-xs">ADD CREDENTIAL</span>
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredCredentials.map((cred, index) => (
                <motion.div
                  key={cred.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-pixel-card group pixel-card-hover"
                  style={{
                    boxShadow: '-4px 0 0 0 #3a4055, 4px 0 0 0 #3a4055, 0 -4px 0 0 #3a4055, 0 4px 0 0 #3a4055'
                  }}
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 flex items-center justify-center ${getCategoryBadgeClass(cred.category)}`}>
                          {getCategoryIcon(cred.category)}
                        </div>
                        <div>
                          <h3 className="font-pixel text-pixel-text text-sm truncate max-w-[140px]">{cred.title}</h3>
                          <span className={`inline-block px-2 py-1 text-xs font-pixel-alt uppercase mt-1 ${getCategoryBadgeClass(cred.category)}`}>
                            {cred.category.replace('-', ' ')}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEditCredential(cred)}
                          className="w-8 h-8 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteCredential(cred.id)}
                          className="w-8 h-8 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {cred.username && (
                        <div className="flex items-center justify-between">
                          <span className="text-pixel-text-muted font-pixel-alt text-lg">Username</span>
                          <div className="flex items-center gap-2">
                            <span className="text-pixel-text font-pixel-alt text-lg truncate max-w-[120px]">{cred.username}</span>
                            <button
                              onClick={() => copyToClipboard(cred.username!, 'Username')}
                              className="w-7 h-7 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}

                      {cred.password && (
                        <div className="flex items-center justify-between">
                          <span className="text-pixel-text-muted font-pixel-alt text-lg">Password</span>
                          <div className="flex items-center gap-2">
                            <span className="text-pixel-text font-mono text-sm">
                              {showPassword[cred.id] ? cred.password : '••••••••'}
                            </span>
                            <button
                              onClick={() => togglePasswordVisibility(cred.id)}
                              className="w-7 h-7 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                            >
                              {showPassword[cred.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </button>
                            <button
                              onClick={() => copyToClipboard(cred.password!, 'Password')}
                              className="w-7 h-7 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}

                      {cred.apiKey && (
                        <div className="flex items-center justify-between">
                          <span className="text-pixel-text-muted font-pixel-alt text-lg">API Key</span>
                          <div className="flex items-center gap-2">
                            <span className="text-pixel-text font-mono text-sm truncate max-w-[80px]">
                              {showPassword[cred.id] ? cred.apiKey : '••••••••'}
                            </span>
                            <button
                              onClick={() => togglePasswordVisibility(cred.id)}
                              className="w-7 h-7 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                            >
                              {showPassword[cred.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </button>
                            <button
                              onClick={() => copyToClipboard(cred.apiKey!, 'API Key')}
                              className="w-7 h-7 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}

                      {cred.token && (
                        <div className="flex items-center justify-between">
                          <span className="text-pixel-text-muted font-pixel-alt text-lg">Token</span>
                          <div className="flex items-center gap-2">
                            <span className="text-pixel-text font-mono text-sm truncate max-w-[80px]">
                              {showPassword[cred.id] ? cred.token : '••••••••'}
                            </span>
                            <button
                              onClick={() => togglePasswordVisibility(cred.id)}
                              className="w-7 h-7 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                            >
                              {showPassword[cred.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </button>
                            <button
                              onClick={() => copyToClipboard(cred.token!, 'Token')}
                              className="w-7 h-7 flex items-center justify-center bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Add/Edit Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-pixel-card border-4 border-pixel-card-border text-pixel-text max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-pixel text-sm">
              {editingCredential ? 'EDIT CREDENTIAL' : 'ADD CREDENTIAL'}
            </DialogTitle>
            <DialogDescription className="text-pixel-text-muted font-pixel-alt text-lg">
              {editingCredential ? 'Update your credential details' : 'Store your credentials securely'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            <div className="space-y-3">
              <Label className="text-pixel-text font-pixel-alt text-lg">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(v) => setFormData({ ...formData, category: v as CredentialCategory })}
              >
                <SelectTrigger className="h-12 bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text font-pixel-alt text-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-pixel-card border-2 border-pixel-card-border text-pixel-text">
                  <SelectItem value="password" className="text-pixel-text font-pixel-alt text-lg focus:bg-pixel-bg-dark">Password</SelectItem>
                  <SelectItem value="api-key" className="text-pixel-text font-pixel-alt text-lg focus:bg-pixel-bg-dark">API Key</SelectItem>
                  <SelectItem value="token" className="text-pixel-text font-pixel-alt text-lg focus:bg-pixel-bg-dark">Token</SelectItem>
                  <SelectItem value="note" className="text-pixel-text font-pixel-alt text-lg focus:bg-pixel-bg-dark">Secure Note</SelectItem>
                  <SelectItem value="other" className="text-pixel-text font-pixel-alt text-lg focus:bg-pixel-bg-dark">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-pixel-text font-pixel-alt text-lg">Title</Label>
              <Input
                placeholder="e.g., GitHub Account"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="h-12 bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted font-pixel-alt text-lg"
              />
            </div>

            {(formData.category === 'password' || formData.category === 'other') && (
              <>
                <div className="space-y-3">
                  <Label className="text-pixel-text font-pixel-alt text-lg">Username</Label>
                  <Input
                    placeholder="Username or email"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="h-12 bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted font-pixel-alt text-lg"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-pixel-text font-pixel-alt text-lg">Password</Label>
                    <button
                      onClick={() => {
                        setGeneratorOptions((prev: typeof generatorOptions) => ({ ...prev, length: 16 }));
                        setIsGeneratorOpen(true);
                      }}
                      className="text-pixel-green hover:text-pixel-cyan font-pixel-alt text-lg flex items-center gap-1"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Generate
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      type={showPassword['form'] ? 'text' : 'password'}
                      placeholder="Enter password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="h-12 flex-1 bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted font-pixel-alt text-lg"
                    />
                    <button
                      onClick={() => togglePasswordVisibility('form')}
                      className="w-12 h-12 flex items-center justify-center bg-pixel-card border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text"
                    >
                      {showPassword['form'] ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </>
            )}

            {formData.category === 'api-key' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-pixel-text font-pixel-alt text-lg">API Key</Label>
                  <button
                    onClick={() => setFormData({ ...formData, apiKey: generateApiKey() })}
                    className="text-pixel-green hover:text-pixel-cyan font-pixel-alt text-lg flex items-center gap-1"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Generate
                  </button>
                </div>
                <Input
                  placeholder="Enter API key"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  className="h-12 bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted font-pixel-alt text-lg"
                />
              </div>
            )}

            {formData.category === 'token' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-pixel-text font-pixel-alt text-lg">Token</Label>
                  <button
                    onClick={() => setFormData({ ...formData, token: generateToken() })}
                    className="text-pixel-green hover:text-pixel-cyan font-pixel-alt text-lg flex items-center gap-1"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Generate
                  </button>
                </div>
                <Input
                  placeholder="Enter token"
                  value={formData.token}
                  onChange={(e) => setFormData({ ...formData, token: e.target.value })}
                  className="h-12 bg-pixel-bg-dark border-2 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted font-pixel-alt text-lg"
                />
              </div>
            )}

            <div className="space-y-3">
              <Label className="text-pixel-text font-pixel-alt text-lg">Notes</Label>
              <textarea
                placeholder="Additional notes (optional)"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full h-24 px-4 py-3 bg-pixel-bg-dark border-4 border-pixel-card-border text-pixel-text placeholder:text-pixel-text-muted resize-none outline-none focus:border-pixel-green font-pixel-alt text-lg"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => {
                setIsAddDialogOpen(false);
                resetForm();
              }}
              className="flex-1 h-12 bg-pixel-card text-pixel-text font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1 border-2 border-pixel-card-border"
            >
              <span className="font-pixel text-xs">CANCEL</span>
            </button>
            <button
              onClick={handleAddCredential}
              className="flex-1 h-12 bg-pixel-green text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1"
              style={{
                boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e, 0 8px 0 0 #16a34a'
              }}
            >
              <span className="font-pixel text-xs">{editingCredential ? 'UPDATE' : 'SAVE'}</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Password Generator Dialog */}
      <Dialog open={isGeneratorOpen} onOpenChange={setIsGeneratorOpen}>
        <DialogContent className="bg-pixel-card border-4 border-pixel-card-border text-pixel-text">
          <DialogHeader>
            <DialogTitle className="font-pixel text-sm">PASSWORD GENERATOR</DialogTitle>
            <DialogDescription className="text-pixel-text-muted font-pixel-alt text-lg">
              Generate a strong, secure password
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="bg-pixel-bg-dark p-4 border-2 border-pixel-card-border">
              <div className="flex items-center justify-between mb-3">
                <code className="text-lg text-pixel-text break-all font-mono">{generatedPassword}</code>
                <button
                  onClick={() => copyToClipboard(generatedPassword, 'Password')}
                  className="w-10 h-10 flex items-center justify-center bg-pixel-card border-2 border-pixel-card-border text-pixel-text-muted hover:text-pixel-text ml-4"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-pixel-card-border overflow-hidden">
                  <div
                    className={`h-full transition-all ${getPasswordStrengthLabel(calculatePasswordStrength(generatedPassword)).color}`}
                    style={{ width: `${(calculatePasswordStrength(generatedPassword) / 5) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-pixel-text-muted font-pixel-alt text-lg">
                  {getPasswordStrengthLabel(calculatePasswordStrength(generatedPassword)).label}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="text-pixel-text font-pixel-alt text-lg">Length</Label>
                  <span className="text-pixel-text font-pixel text-lg">{generatorOptions.length}</span>
                </div>
                <Slider
                  value={[generatorOptions.length]}
                  onValueChange={([v]) => setGeneratorOptions({ ...generatorOptions, length: v })}
                  min={8}
                  max={64}
                  step={1}
                  className="w-full"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-pixel-text font-pixel-alt text-lg">Uppercase (A-Z)</Label>
                  <Switch
                    checked={generatorOptions.includeUppercase}
                    onCheckedChange={(v) => setGeneratorOptions({ ...generatorOptions, includeUppercase: v })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-pixel-text font-pixel-alt text-lg">Lowercase (a-z)</Label>
                  <Switch
                    checked={generatorOptions.includeLowercase}
                    onCheckedChange={(v) => setGeneratorOptions({ ...generatorOptions, includeLowercase: v })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-pixel-text font-pixel-alt text-lg">Numbers (0-9)</Label>
                  <Switch
                    checked={generatorOptions.includeNumbers}
                    onCheckedChange={(v) => setGeneratorOptions({ ...generatorOptions, includeNumbers: v })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-pixel-text font-pixel-alt text-lg">Symbols (!@#$%)</Label>
                  <Switch
                    checked={generatorOptions.includeSymbols}
                    onCheckedChange={(v) => setGeneratorOptions({ ...generatorOptions, includeSymbols: v })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setIsGeneratorOpen(false)}
              className="flex-1 h-12 bg-pixel-card text-pixel-text font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1 border-2 border-pixel-card-border"
            >
              <span className="font-pixel text-xs">CANCEL</span>
            </button>
            <button
              onClick={generateNewPassword}
              className="flex-1 h-12 bg-pixel-cyan text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1"
              style={{
                boxShadow: '-4px 0 0 0 #06b6d4, 4px 0 0 0 #06b6d4, 0 -4px 0 0 #06b6d4, 0 4px 0 0 #06b6d4, 0 8px 0 0 #0891b2'
              }}
            >
              <span className="font-pixel text-xs flex items-center justify-center gap-2">
                <RefreshCw className="w-3 h-3" />
                REGEN
              </span>
            </button>
            <button
              onClick={applyGeneratedPassword}
              className="flex-1 h-12 bg-pixel-green text-pixel-bg-dark font-semibold uppercase tracking-wider transition-all hover:brightness-110 active:translate-y-1"
              style={{
                boxShadow: '-4px 0 0 0 #22c55e, 4px 0 0 0 #22c55e, 0 -4px 0 0 #22c55e, 0 4px 0 0 #22c55e, 0 8px 0 0 #16a34a'
              }}
            >
              <span className="font-pixel text-xs flex items-center justify-center gap-2">
                <Check className="w-3 h-3" />
                USE
              </span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('auth');
  const [masterPassword, setMasterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSetup, setIsSetup] = useState(false);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CredentialCategory | 'all'>('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCredential, setEditingCredential] = useState<Credential | null>(null);
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    username: '',
    password: '',
    apiKey: '',
    token: '',
    notes: '',
    category: 'password' as CredentialCategory
  });

  // Password generator state
  const [generatorOptions, setGeneratorOptions] = useState({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true
  });
  const [generatedPassword, setGeneratedPassword] = useState('');

  useEffect(() => {
    const hasMaster = storageService.hasMasterPassword();
    setIsSetup(hasMaster);
    if (hasMaster && storageService.isSessionActive()) {
      setViewMode('auth');
    }
  }, []);

  const handleSetup = () => {
    if (masterPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (masterPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const hash = encryptionService.hashPassword(masterPassword);
    storageService.setMasterPasswordHash(hash);
    encryptionService.setMasterKey(masterPassword);
    storageService.setSessionActive(true);
    setIsSetup(true);
    setViewMode('dashboard');
    toast.success('Vault created successfully!');
  };

  const handleLogin = () => {
    if (storageService.verifyMasterPassword(masterPassword)) {
      encryptionService.setMasterKey(masterPassword);
      storageService.setSessionActive(true);
      setViewMode('dashboard');
      loadCredentials();
      toast.success('Welcome back!');
    } else {
      toast.error('Incorrect password');
    }
  };

  const handleLogout = () => {
    encryptionService.clearMasterKey();
    storageService.setSessionActive(false);
    setMasterPassword('');
    setViewMode('auth');
    setCredentials([]);
    toast.success('Logged out successfully');
  };

  const loadCredentials = () => {
    try {
      const loaded = storageService.loadCredentials();
      setCredentials(loaded);
    } catch {
      toast.error('Failed to load credentials');
    }
  };

  const saveCredentials = (newCredentials: Credential[]) => {
    try {
      storageService.saveCredentials(newCredentials);
      setCredentials(newCredentials);
    } catch {
      toast.error('Failed to save credentials');
    }
  };

  const handleAddCredential = () => {
    if (!formData.title) {
      toast.error('Title is required');
      return;
    }

    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    const newCredential: Credential = {
      id: editingCredential?.id || crypto.randomUUID(),
      title: formData.title,
      username: formData.username || undefined,
      password: formData.password || undefined,
      apiKey: formData.apiKey || undefined,
      token: formData.token || undefined,
      notes: formData.notes || undefined,
      category: formData.category,
      createdAt: editingCredential?.createdAt || now,
      updatedAt: now
    };

    let newCredentials: Credential[];
    if (editingCredential) {
      newCredentials = credentials.map(c => c.id === editingCredential.id ? newCredential : c);
      toast.success('Credential updated');
    } else {
      newCredentials = [...credentials, newCredential];
      toast.success('Credential added');
    }

    saveCredentials(newCredentials);
    setIsAddDialogOpen(false);
    setEditingCredential(null);
    resetForm();
  };

  const handleDeleteCredential = (id: string) => {
    const newCredentials = credentials.filter(c => c.id !== id);
    saveCredentials(newCredentials);
    toast.success('Credential deleted');
  };

  const handleEditCredential = (credential: Credential) => {
    setEditingCredential(credential);
    setFormData({
      title: credential.title,
      username: credential.username || '',
      password: credential.password || '',
      apiKey: credential.apiKey || '',
      token: credential.token || '',
      notes: credential.notes || '',
      category: credential.category
    });
    setIsAddDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      username: '',
      password: '',
      apiKey: '',
      token: '',
      notes: '',
      category: 'password'
    });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPassword(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const generateNewPassword = () => {
    const password = generatePassword(generatorOptions);
    setGeneratedPassword(password);
  };

  const applyGeneratedPassword = () => {
    setFormData(prev => ({ ...prev, password: generatedPassword }));
    setIsGeneratorOpen(false);
    toast.success('Password applied');
  };

  const filteredCredentials = credentials.filter(cred => {
    const matchesSearch = cred.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (cred.username?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || cred.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAuthSubmit = () => {
    if (isSetup) {
      handleLogin();
    } else {
      handleSetup();
    }
  };

  const handleAddClick = () => {
    resetForm();
    setEditingCredential(null);
    setIsAddDialogOpen(true);
  };

  return (
    <AnimatePresence mode="wait">
      {viewMode === 'auth' && (
        <AuthPage
          key="auth"
          isSetup={isSetup}
          masterPassword={masterPassword}
          setMasterPassword={setMasterPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          onSubmit={handleAuthSubmit}
        />
      )}
      {viewMode === 'dashboard' && (
        <Dashboard
          key="dashboard"
          credentials={credentials}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onLogout={handleLogout}
          filteredCredentials={filteredCredentials}
          showPassword={showPassword}
          togglePasswordVisibility={togglePasswordVisibility}
          copyToClipboard={copyToClipboard}
          onEditCredential={handleEditCredential}
          onDeleteCredential={handleDeleteCredential}
          onAddCredential={handleAddClick}
          isAddDialogOpen={isAddDialogOpen}
          setIsAddDialogOpen={setIsAddDialogOpen}
          isGeneratorOpen={isGeneratorOpen}
          setIsGeneratorOpen={setIsGeneratorOpen}
          editingCredential={editingCredential}
          resetForm={resetForm}
          formData={formData}
          setFormData={setFormData}
          handleAddCredential={handleAddCredential}
          generatorOptions={generatorOptions}
          setGeneratorOptions={setGeneratorOptions}
          generatedPassword={generatedPassword}
          generateNewPassword={generateNewPassword}
          applyGeneratedPassword={applyGeneratedPassword}
        />
      )}
    </AnimatePresence>
  );
}

export default App;
