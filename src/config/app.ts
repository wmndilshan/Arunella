// App configuration and constants
export const APP_NAME = 'Arunella';
export const APP_ENV = import.meta.env.VITE_APP_ENV || 'development';

// Color scheme
export const COLORS = {
  primary: '#0D1B2A',
  accent: '#F4A228',
  secondary: '#E05C1A',
  success: '#27AE60',
  warning: '#F4A228',
  danger: '#E74C3C',
  info: '#1A6FA8',
} as const;

// Program years
export const PROGRAM_YEARS = ['2026', '2025', '2024'] as const;

// Session types
export const SESSION_TYPES = ['AM', 'PM'] as const;

// Gender options
export const GENDER_OPTIONS = ['male', 'female'] as const;

// User roles
export const USER_ROLES = ['admin', 'cic', 'teacher', 'observer', 'public'] as const;

// Score grades
export const SCORE_GRADES = ['Perfect', 'Good', 'Fair', 'Poor'] as const;
