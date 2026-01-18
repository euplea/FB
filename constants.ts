import { Transaction, Budget } from './types';

export const INITIAL_CATEGORIES = [
  'Alimentari',
  'Casa',
  'Trasporti',
  'Svago',
  'Salute',
  'Stipendio',
  'Investimenti',
  'Altro'
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', date: '2023-10-01', description: 'Stipendio Mamma', amount: 2500, category: 'Stipendio', type: 'income' },
  { id: '2', date: '2023-10-05', description: 'Spesa Supermercato', amount: 150, category: 'Alimentari', type: 'expense' },
  { id: '3', date: '2023-10-06', description: 'Benzina', amount: 80, category: 'Trasporti', type: 'expense' },
  { id: '4', date: '2023-10-10', description: 'Bolletta Luce', amount: 120, category: 'Casa', type: 'expense' },
  { id: '5', date: '2023-10-15', description: 'Pizza fuori', amount: 60, category: 'Svago', type: 'expense' },
];

export const MOCK_BUDGETS: Budget[] = [
  { category: 'Alimentari', limit: 600 },
  { category: 'Svago', limit: 200 },
  { category: 'Trasporti', limit: 150 },
  { category: 'Casa', limit: 1000 },
];

export const CSV_HEADER_TRANSACTIONS = "id;date;description;amount;category;type";
export const CSV_HEADER_BUDGETS = "category;limit";