import { CreditProfile, UserPreferences } from '@/types/user';

export function createInitialCreditProfile(): CreditProfile {
  return {
    creditScore: 650,           // Starting score for new users
    creditLimit: 500,           // Initial $500 limit
    availableCredit: 500,
    usedCredit: 0,
    accountAge: 0,
    totalPurchases: 0,
    totalSpent: 0,
    onTimePayments: 0,
    latePayments: 0,
    creditUtilization: 0,
    riskLevel: 'medium',
    lastUpdated: new Date().toISOString()
  };
}

export function createInitialPreferences(): UserPreferences {
  return {
    emailNotifications: true,
    marketingEmails: false,
    defaultPaymentMethod: null,
    favoriteCategory: null,
    currency: 'USD'
  };
}
