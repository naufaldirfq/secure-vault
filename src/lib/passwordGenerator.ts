export interface PasswordOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
}

const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

export function generatePassword(options: PasswordOptions): string {
  let chars = '';
  if (options.includeUppercase) chars += CHAR_SETS.uppercase;
  if (options.includeLowercase) chars += CHAR_SETS.lowercase;
  if (options.includeNumbers) chars += CHAR_SETS.numbers;
  if (options.includeSymbols) chars += CHAR_SETS.symbols;

  if (chars === '') {
    throw new Error('At least one character set must be selected');
  }

  let password = '';
  const array = new Uint32Array(options.length);
  crypto.getRandomValues(array);

  for (let i = 0; i < options.length; i++) {
    password += chars[array[i] % chars.length];
  }

  return password;
}

export function generateApiKey(): string {
  const prefix = 'sk_';
  const length = 48;
  const chars = CHAR_SETS.uppercase + CHAR_SETS.lowercase + CHAR_SETS.numbers;
  
  let key = '';
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  for (let i = 0; i < length; i++) {
    key += chars[array[i] % chars.length];
  }

  return prefix + key;
}

export function generateToken(): string {
  const length = 64;
  const chars = CHAR_SETS.uppercase + CHAR_SETS.lowercase + CHAR_SETS.numbers;
  
  let token = '';
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  for (let i = 0; i < length; i++) {
    token += chars[array[i] % chars.length];
  }

  return token;
}

export function calculatePasswordStrength(password: string): number {
  let score = 0;
  
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  
  return Math.min(score, 5);
}

export function getPasswordStrengthLabel(score: number): { label: string; color: string } {
  switch (score) {
    case 0:
    case 1:
      return { label: 'Very Weak', color: 'bg-red-500' };
    case 2:
      return { label: 'Weak', color: 'bg-orange-500' };
    case 3:
      return { label: 'Fair', color: 'bg-yellow-500' };
    case 4:
      return { label: 'Strong', color: 'bg-blue-500' };
    case 5:
      return { label: 'Very Strong', color: 'bg-green-500' };
    default:
      return { label: 'Unknown', color: 'bg-gray-500' };
  }
}
