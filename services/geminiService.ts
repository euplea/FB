import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget } from '../types';

export const getFinancialAdvice = async (transactions: Transaction[], budgets: Budget[]) => {
  if (!process.env.API_KEY) {
    throw new Error("API Key mancante");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Prepare a summary string for the model
  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const incomeTransactions = transactions.filter(t => t.type === 'income');
  
  const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
  
  const recentTransactions = transactions.slice(0, 10).map(t => 
    `- ${t.date}: ${t.description} (${t.amount}€) [${t.category}]`
  ).join('\n');

  const budgetInfo = budgets.map(b => `- ${b.category}: Limit ${b.limit}€`).join('\n');

  const prompt = `
    Sei un consulente finanziario esperto per famiglie. Analizza questi dati finanziari:
    
    Riepilogo:
    - Entrate Totali: ${totalIncome}€
    - Uscite Totali: ${totalExpense}€
    - Saldo: ${totalIncome - totalExpense}€

    Budget Impostati (Mensili):
    ${budgetInfo}

    Transazioni recenti:
    ${recentTransactions}

    Per favore fornisci:
    1. Un breve commento sulla salute finanziaria.
    2. Tre consigli pratici per risparmiare basati sulle spese effettive rispetto ai budget.
    3. Un tono incoraggiante e familiare.
    
    Rispondi in formato Markdown. Usa l'italiano.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
  });

  return response.text;
};