# TechBudget Improvement Plan - Phase 2: Credit Scoring & BNPL Approval System

## Overview

This document outlines Phase 2 improvements focused on implementing a **credit scoring algorithm** and **intelligent BNPL approval system** based on user purchase history and available credit. All functionality will be implemented using **localStorage** and **dummy data** without any backend or database.

**Core Concept**: Users build credit history through purchases. Their credit score and available credit determine BNPL approval/rejection and maximum installment amounts.

---

## Current State vs. Proposed State

| Feature | Current | Proposed |
|---------|---------|----------|
| BNPL Approval | Always approved | Dynamic based on credit score & available credit |
| Credit Tracking | None | Individual credit profiles with score & limit |
| Purchase History | Not tracked | Full history with impact on credit |
| User Profiles | None | Dummy user profiles in localStorage |
| Credit Limit | Unlimited | User-specific limits ($500 - $5000) |
| Approval Logic | Simple modal | Multi-factor decision engine |
| Payment Plans | Fixed options | Dynamic based on creditworthiness |
| Credit Building | N/A | Purchases improve score over time |

---

## Priority Levels

### **High Priority** (Must Have)
1. User profile system with credit attributes
2. Credit score calculation algorithm
3. Available credit tracking and management
4. BNPL approval/rejection logic
5. Purchase history tracking
6. Credit limit enforcement

### **Medium Priority** (Should Have)
7. Credit score visualization
8. Purchase history display
9. Credit utilization warnings
10. Payment simulation before approval
11. Multiple denial reasons

### **Low Priority** (Nice to Have)
12. Credit score trends over time
13. Credit improvement tips
14. Spending analytics
15. Credit milestone achievements

---

## 1. User Profile System (High Priority)

### Data Structure

```typescript
interface UserProfile {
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
  lastPurchaseAt: string;
}

interface PurchaseRecord {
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

interface BNPLApplication {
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
  applicationDate: string;
}
```

### Dummy User Profiles

Create 5 dummy user profiles representing different credit tiers:

```typescript
const dummyUsers: UserProfile[] = [
  {
    id: "user-1",
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    creditScore: 780,
    creditLimit: 5000,
    availableCredit: 4200,
    usedCredit: 800,
    accountAge: 365,
    totalPurchases: 12,
    totalSpent: 8500,
    onTimePayments: 12,
    latePayments: 0,
    creditUtilization: 16,
    riskLevel: 'low',
    createdAt: '2024-01-12',
    lastPurchaseAt: '2025-01-05'
  },
  {
    id: "user-2",
    name: "Michael Chen",
    email: "m.chen@email.com",
    creditScore: 680,
    creditLimit: 2500,
    availableCredit: 1000,
    usedCredit: 1500,
    accountAge: 180,
    totalPurchases: 6,
    totalSpent: 3200,
    onTimePayments: 5,
    latePayments: 1,
    creditUtilization: 60,
    riskLevel: 'medium',
    createdAt: '2024-07-15',
    lastPurchaseAt: '2024-12-20'
  },
  {
    id: "user-3",
    name: "Emily Rodriguez",
    email: "emily.r@email.com",
    creditScore: 550,
    creditLimit: 1000,
    availableCredit: 100,
    usedCredit: 900,
    accountAge: 45,
    totalPurchases: 2,
    totalSpent: 1200,
    onTimePayments: 1,
    latePayments: 1,
    creditUtilization: 90,
    riskLevel: 'high',
    createdAt: '2024-11-28',
    lastPurchaseAt: '2024-12-15'
  },
  {
    id: "user-4",
    name: "James Wilson",
    email: "j.wilson@email.com",
    creditScore: 720,
    creditLimit: 3500,
    availableCredit: 2800,
    usedCredit: 700,
    accountAge: 270,
    totalPurchases: 8,
    totalSpent: 5400,
    onTimePayments: 8,
    latePayments: 0,
    creditUtilization: 20,
    riskLevel: 'low',
    createdAt: '2024-04-20',
    lastPurchaseAt: '2024-12-28'
  },
  {
    id: "user-5",
    name: "New User",
    email: "new.user@email.com",
    creditScore: 650,
    creditLimit: 500,
    availableCredit: 500,
    usedCredit: 0,
    accountAge: 0,
    totalPurchases: 0,
    totalSpent: 0,
    onTimePayments: 0,
    latePayments: 0,
    creditUtilization: 0,
    riskLevel: 'medium',
    createdAt: '2025-01-12',
    lastPurchaseAt: null
  }
];
```

### localStorage Schema

```typescript
// Key: 'current_user_id'
// Value: string (user ID)

// Key: 'user_profiles'
// Value: JSON.stringify(UserProfile[])

// Key: 'purchase_history'
// Value: JSON.stringify(PurchaseRecord[])

// Key: 'bnpl_applications'
// Value: JSON.stringify(BNPLApplication[])
```

---

## 2. Credit Score Calculation Algorithm (High Priority)

### Credit Score Formula

The credit score (300-850 scale) is calculated based on five weighted factors:

```typescript
interface CreditFactors {
  paymentHistory: number;      // 35% weight
  creditUtilization: number;   // 30% weight
  accountAge: number;          // 15% weight
  purchaseFrequency: number;   // 10% weight
  creditMix: number;           // 10% weight
}

function calculateCreditScore(user: UserProfile): number {
  // 1. Payment History (35%) - 300 points max
  const paymentHistoryScore = calculatePaymentHistory(user);

  // 2. Credit Utilization (30%) - 255 points max
  const utilizationScore = calculateUtilizationScore(user);

  // 3. Account Age (15%) - 127.5 points max
  const accountAgeScore = calculateAccountAgeScore(user);

  // 4. Purchase Frequency (10%) - 85 points max
  const frequencyScore = calculateFrequencyScore(user);

  // 5. Credit Mix (10%) - 85 points max
  const mixScore = calculateCreditMixScore(user);

  // Base score of 300 + weighted factors
  const totalScore = 300 +
    paymentHistoryScore +
    utilizationScore +
    accountAgeScore +
    frequencyScore +
    mixScore;

  // Clamp between 300-850
  return Math.min(850, Math.max(300, Math.round(totalScore)));
}

function calculatePaymentHistory(user: UserProfile): number {
  const totalPayments = user.onTimePayments + user.latePayments;
  if (totalPayments === 0) return 150; // Neutral start

  const onTimeRate = user.onTimePayments / totalPayments;

  // Perfect payment history = 300 points
  // 95% on-time = 285 points
  // 90% on-time = 270 points
  // Below 80% = significant penalty
  if (onTimeRate >= 1.0) return 300;
  if (onTimeRate >= 0.95) return 285;
  if (onTimeRate >= 0.90) return 270;
  if (onTimeRate >= 0.80) return 240;

  // Severe penalty for poor payment history
  return Math.max(50, onTimeRate * 300);
}

function calculateUtilizationScore(user: UserProfile): number {
  const utilization = user.creditUtilization;

  // Optimal utilization: 0-30% = max points
  // 30-50% = good
  // 50-75% = fair
  // 75-90% = poor
  // 90%+ = very poor

  if (utilization <= 30) return 255;
  if (utilization <= 50) return 200;
  if (utilization <= 75) return 150;
  if (utilization <= 90) return 100;
  return 50;
}

function calculateAccountAgeScore(user: UserProfile): number {
  const ageInDays = user.accountAge;

  // 2+ years (730 days) = max points
  // 1 year (365 days) = good points
  // 6 months (180 days) = fair points
  // < 6 months = minimal points

  if (ageInDays >= 730) return 127.5;
  if (ageInDays >= 365) return 100;
  if (ageInDays >= 180) return 75;
  if (ageInDays >= 90) return 50;
  return Math.max(20, (ageInDays / 730) * 127.5);
}

function calculateFrequencyScore(user: UserProfile): number {
  const purchasesPerMonth = user.totalPurchases / Math.max(1, user.accountAge / 30);

  // 1-2 purchases/month = optimal
  // Too many or too few = lower score

  if (purchasesPerMonth >= 1 && purchasesPerMonth <= 2) return 85;
  if (purchasesPerMonth >= 0.5 && purchasesPerMonth < 1) return 70;
  if (purchasesPerMonth > 2 && purchasesPerMonth <= 3) return 70;
  if (purchasesPerMonth > 3) return 50; // Too frequent
  return 40; // Too infrequent
}

function calculateCreditMixScore(user: UserProfile): number {
  // Check purchase history for mix of one-time and BNPL
  const purchaseHistory = getPurchaseHistory(user.id);

  const oneTimePurchases = purchaseHistory.filter(p => p.paymentMethod === 'one-time').length;
  const bnplPurchases = purchaseHistory.filter(p => p.paymentMethod === 'bnpl').length;

  // Good mix = max points
  if (oneTimePurchases > 0 && bnplPurchases > 0) return 85;
  // Only one type but with multiple purchases = decent
  if (user.totalPurchases >= 3) return 60;
  // Very few purchases = minimal
  return 40;
}
```

### Credit Score Impact on Purchases

```typescript
function calculatePurchaseImpact(
  user: UserProfile,
  purchaseAmount: number,
  paymentMethod: 'one-time' | 'bnpl'
): number {
  let impact = 0;

  // Positive impacts
  if (paymentMethod === 'one-time') {
    impact += 5; // Immediate payment is good
  }

  // Account age increases
  impact += 2;

  // Negative impacts
  const newUtilization = ((user.usedCredit + purchaseAmount) / user.creditLimit) * 100;
  if (newUtilization > 75) {
    impact -= 10; // High utilization hurts score
  } else if (newUtilization > 50) {
    impact -= 5;
  }

  return impact;
}
```

---

## 3. BNPL Approval Logic (High Priority)

### Decision Engine

```typescript
interface ApprovalDecision {
  approved: boolean;
  denialReasons?: string[];
  approvedAmount?: number;
  maxPlan?: '6' | '12' | '24';
  monthlyPayment?: number;
  conditions?: string[];
}

function evaluateBNPLApplication(
  user: UserProfile,
  requestedAmount: number,
  requestedPlan: '6' | '12' | '24'
): ApprovalDecision {
  const denialReasons: string[] = [];
  const conditions: string[] = [];

  // Rule 1: Minimum credit score requirement
  if (user.creditScore < 580) {
    denialReasons.push("Credit score below minimum requirement (580)");
  }

  // Rule 2: Available credit check
  if (user.availableCredit < requestedAmount) {
    denialReasons.push(
      `Insufficient available credit. You have $${user.availableCredit} available, but requested $${requestedAmount}`
    );
  }

  // Rule 3: Credit utilization after purchase
  const newUtilization = ((user.usedCredit + requestedAmount) / user.creditLimit) * 100;
  if (newUtilization > 95) {
    denialReasons.push("Purchase would exceed safe credit utilization limit");
  }

  // Rule 4: Account age requirement for large purchases
  if (requestedAmount > 1000 && user.accountAge < 90) {
    denialReasons.push("Account too new for purchases over $1,000. Please build purchase history first.");
  }

  // Rule 5: Payment history check
  const paymentHistoryRatio = user.onTimePayments / Math.max(1, user.onTimePayments + user.latePayments);
  if (paymentHistoryRatio < 0.85 && user.totalPurchases > 0) {
    denialReasons.push("Payment history does not meet our requirements (85% on-time minimum)");
  }

  // Rule 6: Maximum purchase amount based on credit score
  const maxPurchaseAmount = calculateMaxPurchaseAmount(user);
  if (requestedAmount > maxPurchaseAmount) {
    denialReasons.push(
      `Requested amount exceeds maximum for your credit score. Maximum: $${maxPurchaseAmount}`
    );
  }

  // If any denial reasons, reject
  if (denialReasons.length > 0) {
    return {
      approved: false,
      denialReasons
    };
  }

  // Approved - determine plan restrictions
  const maxPlan = determineMaxPlan(user, requestedAmount);
  const finalPlan = comparePlans(requestedPlan, maxPlan);
  const monthlyPayment = calculateMonthlyPayment(requestedAmount, finalPlan);

  // Add conditions for borderline approvals
  if (user.creditScore < 650) {
    conditions.push("First payment due immediately");
  }

  if (newUtilization > 75) {
    conditions.push("Additional purchases may be restricted until payment is made");
  }

  return {
    approved: true,
    approvedAmount: requestedAmount,
    maxPlan: finalPlan,
    monthlyPayment,
    conditions: conditions.length > 0 ? conditions : undefined
  };
}

function calculateMaxPurchaseAmount(user: UserProfile): number {
  // Base on credit score tiers
  if (user.creditScore >= 750) {
    return Math.min(user.availableCredit, 3000);
  } else if (user.creditScore >= 700) {
    return Math.min(user.availableCredit, 2000);
  } else if (user.creditScore >= 650) {
    return Math.min(user.availableCredit, 1500);
  } else if (user.creditScore >= 600) {
    return Math.min(user.availableCredit, 1000);
  } else {
    return Math.min(user.availableCredit, 500);
  }
}

function determineMaxPlan(user: UserProfile, amount: number): '6' | '12' | '24' {
  // Higher credit scores get longer terms
  if (user.creditScore >= 720 && amount >= 1000) {
    return '24';
  } else if (user.creditScore >= 680 && amount >= 750) {
    return '12';
  } else {
    return '6';
  }
}

function comparePlans(requested: '6' | '12' | '24', max: '6' | '12' | '24'): '6' | '12' | '24' {
  const planOrder = { '6': 1, '12': 2, '24': 3 };
  return planOrder[requested] <= planOrder[max] ? requested : max;
}

function calculateMonthlyPayment(amount: number, plan: '6' | '12' | '24'): number {
  const months = parseInt(plan);
  const interestRate = getInterestRate(plan);

  // Simple interest calculation
  const totalWithInterest = amount * (1 + interestRate);
  return Math.round((totalWithInterest / months) * 100) / 100;
}

function getInterestRate(plan: '6' | '12' | '24'): number {
  // Interest rates by term length
  switch (plan) {
    case '6': return 0.05;   // 5%
    case '12': return 0.10;  // 10%
    case '24': return 0.15;  // 15%
  }
}
```

---

## 4. Available Credit Management (High Priority)

### Credit Tracking Functions

```typescript
function updateAvailableCredit(
  user: UserProfile,
  purchaseAmount: number,
  operation: 'reduce' | 'restore'
): UserProfile {
  const updated = { ...user };

  if (operation === 'reduce') {
    updated.usedCredit += purchaseAmount;
    updated.availableCredit -= purchaseAmount;
  } else {
    updated.usedCredit -= purchaseAmount;
    updated.availableCredit += purchaseAmount;
  }

  // Recalculate utilization
  updated.creditUtilization = Math.round(
    (updated.usedCredit / updated.creditLimit) * 100
  );

  // Update risk level
  updated.riskLevel = calculateRiskLevel(updated);

  return updated;
}

function calculateRiskLevel(user: UserProfile): 'low' | 'medium' | 'high' {
  const score = user.creditScore;
  const utilization = user.creditUtilization;

  // High risk: Low score OR high utilization
  if (score < 600 || utilization > 80) return 'high';

  // Medium risk: Medium score OR medium utilization
  if (score < 700 || utilization > 50) return 'medium';

  // Low risk: Good score AND low utilization
  return 'low';
}

function increaseCreditLimit(user: UserProfile): UserProfile {
  // Automatic credit limit increases for good behavior
  const eligibleForIncrease =
    user.creditScore >= 700 &&
    user.onTimePayments >= 6 &&
    user.latePayments === 0 &&
    user.accountAge >= 180;

  if (!eligibleForIncrease) return user;

  const updated = { ...user };
  const increaseAmount = Math.min(500, user.creditLimit * 0.2);

  updated.creditLimit += increaseAmount;
  updated.availableCredit += increaseAmount;
  updated.creditUtilization = Math.round(
    (updated.usedCredit / updated.creditLimit) * 100
  );

  return updated;
}
```

---

## 5. Purchase History Tracking (High Priority)

### Tracking Functions

```typescript
function recordPurchase(
  user: UserProfile,
  orderNumber: string,
  items: CartItem[],
  totalAmount: number,
  paymentMethod: 'one-time' | 'bnpl',
  bnplPlan?: '6' | '12' | '24'
): PurchaseRecord {
  const creditImpact = calculatePurchaseImpact(user, totalAmount, paymentMethod);

  const purchase: PurchaseRecord = {
    id: `purchase-${Date.now()}`,
    userId: user.id,
    orderNumber,
    items,
    totalAmount,
    paymentMethod,
    bnplPlan,
    monthlyPayment: bnplPlan ? calculateMonthlyPayment(totalAmount, bnplPlan) : undefined,
    purchaseDate: new Date().toISOString(),
    creditImpact,
    status: 'completed'
  };

  // Save to localStorage
  const history = JSON.parse(localStorage.getItem('purchase_history') || '[]');
  history.push(purchase);
  localStorage.setItem('purchase_history', JSON.stringify(history));

  return purchase;
}

function getPurchaseHistory(userId: string): PurchaseRecord[] {
  const history = JSON.parse(localStorage.getItem('purchase_history') || '[]');
  return history.filter((p: PurchaseRecord) => p.userId === userId);
}

function updateUserAfterPurchase(user: UserProfile, purchase: PurchaseRecord): UserProfile {
  const updated = { ...user };

  // Update purchase stats
  updated.totalPurchases += 1;
  updated.totalSpent += purchase.totalAmount;
  updated.lastPurchaseAt = purchase.purchaseDate;

  // Update credit if BNPL
  if (purchase.paymentMethod === 'bnpl') {
    updated.usedCredit += purchase.totalAmount;
    updated.availableCredit -= purchase.totalAmount;
    updated.creditUtilization = Math.round(
      (updated.usedCredit / updated.creditLimit) * 100
    );
  }

  // Apply credit score impact
  updated.creditScore = calculateCreditScore(updated);
  updated.riskLevel = calculateRiskLevel(updated);

  return updated;
}
```

---

## 6. Credit Score Visualization (Medium Priority)

### Credit Score Display Component

```typescript
interface CreditScoreDisplayProps {
  score: number;
  trend?: 'up' | 'down' | 'stable';
  changeAmount?: number;
}

const CreditScoreDisplay = ({ score, trend, changeAmount }: CreditScoreDisplayProps) => {
  const getScoreColor = (score: number) => {
    if (score >= 740) return 'text-green-600';
    if (score >= 670) return 'text-yellow-600';
    if (score >= 580) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreRating = (score: number) => {
    if (score >= 740) return 'Excellent';
    if (score >= 670) return 'Good';
    if (score >= 580) return 'Fair';
    return 'Poor';
  };

  return (
    <div className="bg-card rounded-xl p-6 shadow-sm border">
      <h3 className="text-lg font-semibold mb-4">Your Credit Score</h3>

      <div className="flex items-center justify-between mb-4">
        <div>
          <div className={`text-5xl font-bold ${getScoreColor(score)}`}>
            {score}
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            {getScoreRating(score)}
          </div>
        </div>

        {trend && changeAmount && (
          <div className="flex items-center gap-2">
            {trend === 'up' && <TrendingUp className="h-5 w-5 text-green-600" />}
            {trend === 'down' && <TrendingDown className="h-5 w-5 text-red-600" />}
            {trend === 'stable' && <Minus className="h-5 w-5 text-gray-600" />}
            <span className={trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'}>
              {changeAmount > 0 ? '+' : ''}{changeAmount}
            </span>
          </div>
        )}
      </div>

      {/* Score Range Visualization */}
      <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="absolute h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"
          style={{ width: '100%' }}
        />
        <div
          className="absolute h-full w-1 bg-gray-900"
          style={{ left: `${((score - 300) / 550) * 100}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-muted-foreground mt-2">
        <span>300</span>
        <span>850</span>
      </div>
    </div>
  );
};
```

### Credit Factors Breakdown

```typescript
const CreditFactorsBreakdown = ({ user }: { user: UserProfile }) => {
  const factors = [
    {
      name: 'Payment History',
      weight: '35%',
      score: calculatePaymentHistory(user),
      max: 300,
      description: `${user.onTimePayments} on-time, ${user.latePayments} late`
    },
    {
      name: 'Credit Utilization',
      weight: '30%',
      score: calculateUtilizationScore(user),
      max: 255,
      description: `${user.creditUtilization}% of limit used`
    },
    {
      name: 'Account Age',
      weight: '15%',
      score: calculateAccountAgeScore(user),
      max: 127.5,
      description: `${Math.floor(user.accountAge / 30)} months`
    },
    {
      name: 'Purchase Frequency',
      weight: '10%',
      score: calculateFrequencyScore(user),
      max: 85,
      description: `${user.totalPurchases} total purchases`
    },
    {
      name: 'Credit Mix',
      weight: '10%',
      score: calculateCreditMixScore(user),
      max: 85,
      description: 'Payment method variety'
    }
  ];

  return (
    <div className="bg-card rounded-xl p-6 shadow-sm border">
      <h3 className="text-lg font-semibold mb-4">Credit Score Factors</h3>

      <div className="space-y-4">
        {factors.map((factor) => (
          <div key={factor.name}>
            <div className="flex justify-between items-center mb-2">
              <div>
                <span className="font-medium">{factor.name}</span>
                <span className="text-xs text-muted-foreground ml-2">({factor.weight})</span>
              </div>
              <span className="text-sm font-semibold">
                {Math.round(factor.score)}/{factor.max}
              </span>
            </div>

            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${(factor.score / factor.max) * 100}%` }}
              />
            </div>

            <div className="text-xs text-muted-foreground mt-1">
              {factor.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## 7. User Flows

### Flow 1: BNPL Application with Approval

```
1. User adds item to cart ($899 laptop)
2. Clicks "Buy Now, Pay Later"
3. System checks current user (from localStorage 'current_user_id')
4. Loads user profile (creditScore: 720, availableCredit: $2800)
5. User selects 12-month plan
6. System evaluates:
   - ✓ Credit score 720 >= 580 minimum
   - ✓ Available credit $2800 >= $899
   - ✓ New utilization 43% < 95%
   - ✓ Account age 270 days >= 90 days for $899
   - ✓ Payment history 100% on-time
   - ✓ Max purchase amount $2000 >= $899
   - ✓ Max plan for score 720: 24 months (requested 12 OK)
7. **APPROVED**
8. Shows approval modal:
   - Amount: $899
   - Plan: 12 months
   - Monthly Payment: $82.42
   - Interest: 10%
9. User confirms
10. System updates:
    - usedCredit: $700 → $1599
    - availableCredit: $2800 → $1901
    - creditUtilization: 20% → 43%
    - totalPurchases: 8 → 9
11. Records purchase in localStorage
12. Navigates to order confirmation
```

### Flow 2: BNPL Application with Denial

```
1. User adds item to cart ($1299 laptop)
2. Clicks "Buy Now, Pay Later"
3. System checks current user (from localStorage)
4. Loads user profile (creditScore: 550, availableCredit: $100)
5. User selects 24-month plan
6. System evaluates:
   - ✗ Available credit $100 < $1299
   - ✗ New utilization would be 120% > 95%
   - ✗ Max purchase amount $500 < $1299
7. **DENIED**
8. Shows denial modal with reasons:
   - "Insufficient available credit. You have $100 available, but requested $1299"
   - "Purchase would exceed safe credit utilization limit"
   - "Requested amount exceeds maximum for your credit score. Maximum: $500"
9. Shows alternatives:
   - "Make a one-time payment"
   - "Choose a lower-priced item (under $500)"
   - "Build credit history with smaller purchases"
10. User can view credit score details and tips for improvement
```

### Flow 3: Building Credit (New User)

```
1. New user profile created:
   - creditScore: 650 (starting score)
   - creditLimit: $500
   - availableCredit: $500
   - totalPurchases: 0
2. User makes first purchase ($349 laptop, one-time payment)
3. System records purchase:
   - Updates totalPurchases: 0 → 1
   - Updates totalSpent: 0 → 349
   - Updates accountAge: 0 → 1
   - Updates onTimePayments: 0 → 1
   - creditImpact: +7 (one-time payment +5, account age +2)
4. Credit score recalculated:
   - Payment history: 150 → 300 (perfect record)
   - Account age: 20 → 25
   - New score: 650 → 657
5. After 90 days and 3 more successful purchases:
   - creditScore: 657 → 695
   - creditLimit automatically increases: $500 → $750
6. User now eligible for BNPL on purchases up to $1000
```

---

## 8. Integration with Existing Components

### BNPLModal Component Updates

```typescript
// src/components/BNPLModal.tsx

import { evaluateBNPLApplication, recordBNPLApplication } from '@/lib/creditEngine';

const BNPLModal = ({ computer, isOpen, onClose }) => {
  const [selectedPlan, setSelectedPlan] = useState<'6' | '12' | '24'>('12');
  const [evaluationResult, setEvaluationResult] = useState<ApprovalDecision | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (isOpen && computer) {
      // Load current user
      const userId = localStorage.getItem('current_user_id') || 'user-5';
      const users = JSON.parse(localStorage.getItem('user_profiles') || '[]');
      const user = users.find((u: UserProfile) => u.id === userId);
      setCurrentUser(user);

      // Evaluate application
      const result = evaluateBNPLApplication(user, computer.price, selectedPlan);
      setEvaluationResult(result);
    }
  }, [isOpen, computer, selectedPlan]);

  const handleConfirm = () => {
    if (!evaluationResult?.approved) return;

    // Record application
    const application = recordBNPLApplication(
      currentUser,
      computer.price,
      selectedPlan,
      evaluationResult
    );

    // Navigate to purchase with approval data
    navigate('/purchase', {
      state: {
        computer,
        bnplApproval: {
          plan: evaluationResult.maxPlan,
          monthlyPayment: evaluationResult.monthlyPayment,
          applicationId: application.id
        }
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        {evaluationResult?.approved ? (
          <>
            <DialogTitle>BNPL Application Approved!</DialogTitle>
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <Check className="h-6 w-6 text-green-600 mb-2" />
                <p>Your application has been approved!</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Purchase Amount:</span>
                  <span className="font-semibold">${computer.price}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Plan:</span>
                  <span className="font-semibold">{evaluationResult.maxPlan} months</span>
                </div>
                <div className="flex justify-between">
                  <span>Monthly Payment:</span>
                  <span className="font-semibold">${evaluationResult.monthlyPayment}</span>
                </div>
                <div className="flex justify-between">
                  <span>Your Credit Score:</span>
                  <span className="font-semibold">{currentUser?.creditScore}</span>
                </div>
              </div>

              {evaluationResult.conditions && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Important Conditions</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc pl-4 mt-2">
                      {evaluationResult.conditions.map((condition, i) => (
                        <li key={i}>{condition}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </>
        ) : (
          <>
            <DialogTitle>BNPL Application Denied</DialogTitle>
            <div className="space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <XCircle className="h-6 w-6 text-red-600 mb-2" />
                <p>We're unable to approve your application at this time.</p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Reasons:</h4>
                <ul className="list-disc pl-4 space-y-1 text-sm">
                  {evaluationResult?.denialReasons?.map((reason, i) => (
                    <li key={i}>{reason}</li>
                  ))}
                </ul>
              </div>

              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertTitle>Ways to Improve</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc pl-4 mt-2 text-sm">
                    <li>Build credit history with smaller purchases</li>
                    <li>Make on-time payments to improve credit score</li>
                    <li>Reduce credit utilization below 50%</li>
                    <li>Consider one-time payment for this purchase</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
```

### User Profile Page (New)

```typescript
// src/pages/UserProfile.tsx

const UserProfile = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [purchaseHistory, setPurchaseHistory] = useState<PurchaseRecord[]>([]);

  useEffect(() => {
    const userId = localStorage.getItem('current_user_id') || 'user-5';
    const users = JSON.parse(localStorage.getItem('user_profiles') || '[]');
    const foundUser = users.find((u: UserProfile) => u.id === userId);
    setUser(foundUser);

    const history = getPurchaseHistory(userId);
    setPurchaseHistory(history);
  }, []);

  if (!user) return <div>Loading...</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Your Profile</h1>

      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <CreditScoreDisplay score={user.creditScore} />
        <CreditFactorsBreakdown user={user} />
      </div>

      {/* Credit Limit Card */}
      <div className="bg-card rounded-xl p-6 shadow-sm border mb-8">
        <h3 className="text-lg font-semibold mb-4">Credit Limit</h3>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span>Total Credit Limit:</span>
            <span className="text-2xl font-bold">${user.creditLimit}</span>
          </div>

          <div className="flex justify-between items-center">
            <span>Available Credit:</span>
            <span className="text-2xl font-bold text-green-600">
              ${user.availableCredit}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span>Used Credit:</span>
            <span className="text-2xl font-bold text-orange-600">
              ${user.usedCredit}
            </span>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Credit Utilization</span>
              <span className={
                user.creditUtilization < 30 ? 'text-green-600' :
                user.creditUtilization < 50 ? 'text-yellow-600' :
                user.creditUtilization < 75 ? 'text-orange-600' :
                'text-red-600'
              }>
                {user.creditUtilization}%
              </span>
            </div>

            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  user.creditUtilization < 30 ? 'bg-green-500' :
                  user.creditUtilization < 50 ? 'bg-yellow-500' :
                  user.creditUtilization < 75 ? 'bg-orange-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${user.creditUtilization}%` }}
              />
            </div>

            <p className="text-xs text-muted-foreground mt-1">
              Recommended: Keep below 30%
            </p>
          </div>
        </div>
      </div>

      {/* Purchase History */}
      <div className="bg-card rounded-xl p-6 shadow-sm border">
        <h3 className="text-lg font-semibold mb-4">Purchase History</h3>

        {purchaseHistory.length === 0 ? (
          <p className="text-muted-foreground">No purchases yet</p>
        ) : (
          <div className="space-y-4">
            {purchaseHistory.map((purchase) => (
              <div key={purchase.id} className="border-b pb-4 last:border-b-0">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-semibold">{purchase.orderNumber}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(purchase.purchaseDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">${purchase.totalAmount}</div>
                    <Badge variant={purchase.paymentMethod === 'one-time' ? 'secondary' : 'default'}>
                      {purchase.paymentMethod === 'one-time' ? 'Paid in Full' : `BNPL ${purchase.bnplPlan}mo`}
                    </Badge>
                  </div>
                </div>

                <div className="text-sm">
                  {purchase.items.length} item(s)
                </div>

                {purchase.creditImpact !== 0 && (
                  <div className="text-xs mt-2">
                    <span className={purchase.creditImpact > 0 ? 'text-green-600' : 'text-red-600'}>
                      Credit impact: {purchase.creditImpact > 0 ? '+' : ''}{purchase.creditImpact}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
```

---

## 9. Implementation Checklist

### High Priority
- [ ] Create `src/types/credit.ts` with all credit-related interfaces
- [ ] Create `src/data/dummyUsers.ts` with 5 user profiles
- [ ] Create `src/lib/creditEngine.ts` with all credit calculation functions
- [ ] Initialize localStorage with dummy data on first load
- [ ] Update BNPLModal with approval/denial logic
- [ ] Create user selector dropdown (to switch between dummy users for testing)
- [ ] Update Purchase page to handle approved BNPL with credit tracking
- [ ] Implement credit update on purchase completion
- [ ] Test all approval scenarios (approved, denied, conditional)

### Medium Priority
- [ ] Create UserProfile page with credit dashboard
- [ ] Add CreditScoreDisplay component
- [ ] Add CreditFactorsBreakdown component
- [ ] Display purchase history with credit impact
- [ ] Add credit utilization warnings in cart/checkout
- [ ] Show max purchase amount on product pages
- [ ] Add "Build Your Credit" tips section

### Low Priority
- [ ] Add credit score trend chart (last 6 months)
- [ ] Add credit improvement tips based on user's weak factors
- [ ] Add spending analytics dashboard
- [ ] Add achievement badges (e.g., "Perfect Payment History")
- [ ] Add credit limit increase notifications

---

## 10. Testing Scenarios

### Scenario 1: High Credit Score User
- **User**: Sarah Johnson (ID: user-1)
- **Credit Score**: 780
- **Available Credit**: $4200
- **Test**: Purchase $1500 laptop with 24-month BNPL
- **Expected**: ✓ Approved, all plans available

### Scenario 2: Medium Credit Score User
- **User**: Michael Chen (ID: user-2)
- **Credit Score**: 680
- **Available Credit**: $1000
- **Test**: Purchase $1200 laptop with 24-month BNPL
- **Expected**: ✗ Denied (insufficient available credit)

### Scenario 3: Low Credit Score User
- **User**: Emily Rodriguez (ID: user-3)
- **Credit Score**: 550
- **Available Credit**: $100
- **Test**: Purchase $899 laptop with 12-month BNPL
- **Expected**: ✗ Denied (multiple reasons: low score, insufficient credit, high utilization)

### Scenario 4: New User Building Credit
- **User**: New User (ID: user-5)
- **Credit Score**: 650
- **Available Credit**: $500
- **Test**: Purchase $349 laptop with one-time payment
- **Expected**: ✓ Approved, credit score increases after purchase

### Scenario 5: Borderline Approval
- **User**: James Wilson (ID: user-4)
- **Credit Score**: 720
- **Test**: Purchase $2800 item (99% of available credit)
- **Expected**: ✓ Approved with conditions (restrictions on future purchases)

---

## 11. localStorage Structure

```typescript
// current_user_id
"user-1"

// user_profiles
[
  {
    id: "user-1",
    name: "Sarah Johnson",
    creditScore: 780,
    creditLimit: 5000,
    availableCredit: 4200,
    // ... full UserProfile
  },
  // ... 4 more users
]

// purchase_history
[
  {
    id: "purchase-1234567890",
    userId: "user-1",
    orderNumber: "ORD-1234567890-ABC123",
    totalAmount: 899,
    paymentMethod: "bnpl",
    bnplPlan: "12",
    creditImpact: -3,
    // ... full PurchaseRecord
  }
]

// bnpl_applications
[
  {
    id: "app-1234567890",
    userId: "user-1",
    requestedAmount: 899,
    approved: true,
    creditScoreAtApplication: 780,
    // ... full BNPLApplication
  }
]
```

---

## Summary

This improvement plan establishes a complete credit scoring and BNPL approval system using only frontend technologies. Key features include:

1. **5 dummy user profiles** representing different credit tiers
2. **Multi-factor credit scoring** (300-850 scale) based on payment history, utilization, account age, etc.
3. **Intelligent BNPL approval** with 6+ decision rules
4. **Dynamic credit limits** and available credit tracking
5. **Purchase history** with credit impact tracking
6. **Visual credit dashboard** with score breakdown and trends

All data persists in localStorage, making it easy to test different scenarios by switching between dummy users. The system provides realistic approval/denial decisions while helping users understand how to build credit through responsible purchasing.
