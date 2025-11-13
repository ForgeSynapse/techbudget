export interface CreditProfile {
  creditScore: number;        // 300-850 (FICO-like scale)
  creditLimit: number;        // Total credit available
  availableCredit: number;    // Remaining credit
  usedCredit: number;         // Currently owed
  accountAge: number;         // Days since account creation
  totalPurchases: number;     // Lifetime purchase count
  totalSpent: number;         // Lifetime spend amount
  onTimePayments: number;     // Count of on-time payments
  latePayments: number;       // Count of late payments
  creditUtilization: number;  // Percentage (0-100)
  riskLevel: 'low' | 'medium' | 'high';
  lastUpdated: string;
}

export interface UserPreferences {
  emailNotifications: boolean;
  marketingEmails: boolean;
  defaultPaymentMethod: 'one-time' | 'bnpl' | null;
  favoriteCategory: string | null;
  currency: 'USD' | 'EUR' | 'GBP';
}

export interface AppUser {
  // Clerk user fields
  clerkId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string;

  // Custom fields
  creditProfile: CreditProfile;
  preferences: UserPreferences;
  createdAt: string;
}

export interface PurchaseRecord {
  id: string;
  userId: string;
  orderNumber: string;
  items: any[]; // Will be typed when cart is implemented
  totalAmount: number;
  paymentMethod: 'one-time' | 'bnpl';
  bnplPlan?: '6' | '12' | '24';
  monthlyPayment?: number;
  purchaseDate: string;
  creditImpact: number;       // How much this affected credit score
  status: 'completed' | 'in-progress' | 'cancelled';
}

export interface BNPLApplication {
  id: string;
  userId: string;
  requestedAmount: number;
  requestedPlan: '6' | '12' | '24';
  creditScoreAtApplication: number;
  availableCreditAtApplication: number;
  approved: boolean;
  denialReasons?: string[];
  approvedAmount?: number;
  approvedPlan?: '6' | '12' | '24';
  monthlyPayment?: number;
  conditions?: string[];
  applicationDate: string;
}
