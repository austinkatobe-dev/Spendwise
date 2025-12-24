
import { Category, UserSettings, Budget } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', emoji: '🍔', color: '#f87171' },
  { id: 'transport', name: 'Transport', emoji: '🚗', color: '#60a5fa' },
  { id: 'rent', name: 'Rent', emoji: '🏠', color: '#fbbf24' },
  { id: 'data', name: 'Data', emoji: '🌐', color: '#c084fc' },
  { id: 'fun', name: 'Fun', emoji: '🎉', color: '#f472b6' },
  { id: 'bills', name: 'Bills', emoji: '📄', color: '#4ade80' },
  { id: 'health', name: 'Health', emoji: '💊', color: '#fb7185' },
];

export const DEFAULT_SETTINGS: UserSettings = {
  currency: 'USD',
  currencySymbol: '$',
  theme: 'dark',
  startOfWeek: 1,
};

export const DEFAULT_BUDGET: Budget = {
  daily: 50,
  weekly: 300,
  monthly: 1200,
  categoryBudgets: {},
};
