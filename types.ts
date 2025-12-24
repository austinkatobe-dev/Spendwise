
export type CategoryType = 'Food' | 'Transport' | 'Rent' | 'Data' | 'Fun' | 'Bills' | 'Health' | 'Custom';
export type Frequency = 'Daily' | 'Weekly' | 'Monthly';

export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  date: string; // ISO format (YYYY-MM-DD)
  timestamp: number; // Unix timestamp in ms
  note?: string;
  tags?: string[];
  isRecurringInstance?: boolean;
}

export interface RecurringExpense {
  id: string;
  amount: number;
  categoryId: string;
  note?: string;
  frequency: Frequency;
  startDate: string;
  lastProcessedDate: string; // To track when we last spawned an instance
}

export interface Budget {
  daily: number;
  weekly: number;
  monthly: number;
  categoryBudgets: Record<string, number>;
}

export interface UserSettings {
  currency: string;
  currencySymbol: string;
  theme: 'dark' | 'amoled';
  startOfWeek: number; // 0 for Sunday, 1 for Monday
}

export interface AppState {
  expenses: Expense[];
  recurringExpenses: RecurringExpense[];
  categories: Category[];
  budget: Budget;
  settings: UserSettings;
}
