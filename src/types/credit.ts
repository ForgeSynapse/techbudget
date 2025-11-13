import { CartItem } from "./computer";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  creditScore: number;        // 300-850 (FICO-like scale)
  creditLimit: number;        // Total credit available
  availableCredit: number;    // Remaining credit
  usedCredit: number;         // Currently owed
  accountAge: number;         // Days since first purchase
  totalPurchases: number;     // Lifetime purchase count
  totalSpent: number;         // Lifetime spend amount
  onTimePayments: number;     // Count of on-time payments
  latePayments: number;       // Count of late payments
  creditUtilization: number;  // Percentage (0-100)
  riskLevel: 'low' | 'medium' | 'high';
  createdAt: string;
  lastPurchaseAt: string | null;
}

export interface PurchaseRecord {
  id: string;
  userId: string;
  orderNumber: string;
  items: CartItem[];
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

export interface ApprovalDecision {
  approved: boolean;
  denialReasons?: string[];
  approvedAmount?: number;
  maxPlan?: '6' | '12' | '24';
  monthlyPayment?: number;
  conditions?: string[];
}

export interface CreditFactors {
  paymentHistory: number;      // 35% weight
  creditUtilization: number;   // 30% weight
  accountAge: number;          // 15% weight
  purchaseFrequency: number;   // 10% weight
  creditMix: number;           // 10% weight
}
