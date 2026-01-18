import { Transaction, Budget } from '../types';
import { CSV_HEADER_TRANSACTIONS, CSV_HEADER_BUDGETS } from '../constants';

export const exportTransactionsToCSV = (transactions: Transaction[]): string => {
  const rows = transactions.map(t => 
    `${t.id};${t.date};${t.description};${t.amount};${t.category};${t.type}`
  );
  return [CSV_HEADER_TRANSACTIONS, ...rows].join('\n');
};

export const exportBudgetsToCSV = (budgets: Budget[]): string => {
  const rows = budgets.map(b => 
    `${b.category};${b.limit}`
  );
  return [CSV_HEADER_BUDGETS, ...rows].join('\n');
};

export const parseTransactionsCSV = (csv: string): Transaction[] => {
  const lines = csv.trim().split('\n');
  const transactions: Transaction[] = [];
  
  // Skip header if present
  const startIndex = lines[0].startsWith('id;') ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const [id, date, description, amountStr, category, typeStr] = line.split(';');
    
    if (id && amountStr) {
      transactions.push({
        id,
        date,
        description,
        amount: parseFloat(amountStr),
        category,
        type: typeStr as 'income' | 'expense'
      });
    }
  }
  return transactions;
};

export const parseBudgetsCSV = (csv: string): Budget[] => {
  const lines = csv.trim().split('\n');
  const budgets: Budget[] = [];

  const startIndex = lines[0].startsWith('category;') ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const [category, limitStr] = line.split(';');
    if (category && limitStr) {
      budgets.push({
        category,
        limit: parseFloat(limitStr)
      });
    }
  }
  return budgets;
};