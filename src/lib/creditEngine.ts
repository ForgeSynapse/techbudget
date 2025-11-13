import {
  UserProfile,
  PurchaseRecord,
  BNPLApplication,
  ApprovalDecision,
  CreditFactors,
} from '@/types/credit';
import { CreditProfile } from '@/types/user';
import { CartItem } from '@/types/computer';

// ============================================================================
// CREDIT SCORE CALCULATION
// ============================================================================

export function calculatePaymentHistory(user: UserProfile): number {
  const totalPayments = user.onTimePayments + user.latePayments;
  if (totalPayments === 0) return 150; // Neutral start

  const onTimeRate = user.onTimePayments / totalPayments;

  // Perfect payment history = 300 points
  // 95% on-time = 285 points
  // 90% on-time = 270 points
  // Below 80% = significant penalty
  if (onTimeRate >= 1.0) return 300;
  if (onTimeRate >= 0.95) return 285;
  if (onTimeRate >= 0.9) return 270;
  if (onTimeRate >= 0.8) return 240;

  // Severe penalty for poor payment history
  return Math.max(50, onTimeRate * 300);
}

export function calculateUtilizationScore(user: UserProfile): number {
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

export function calculateAccountAgeScore(user: UserProfile): number {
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

export function calculateFrequencyScore(user: UserProfile): number {
  const purchasesPerMonth =
    user.totalPurchases / Math.max(1, user.accountAge / 30);

  // 1-2 purchases/month = optimal
  // Too many or too few = lower score

  if (purchasesPerMonth >= 1 && purchasesPerMonth <= 2) return 85;
  if (purchasesPerMonth >= 0.5 && purchasesPerMonth < 1) return 70;
  if (purchasesPerMonth > 2 && purchasesPerMonth <= 3) return 70;
  if (purchasesPerMonth > 3) return 50; // Too frequent
  return 40; // Too infrequent
}

export function calculateCreditMixScore(user: UserProfile): number {
  // Check purchase history for mix of one-time and BNPL
  const purchaseHistory = getPurchaseHistory(user.id);

  const oneTimePurchases = purchaseHistory.filter(
    (p) => p.paymentMethod === 'one-time'
  ).length;
  const bnplPurchases = purchaseHistory.filter(
    (p) => p.paymentMethod === 'bnpl'
  ).length;

  // Good mix = max points
  if (oneTimePurchases > 0 && bnplPurchases > 0) return 85;
  // Only one type but with multiple purchases = decent
  if (user.totalPurchases >= 3) return 60;
  // Very few purchases = minimal
  return 40;
}

export function calculateCreditScore(user: UserProfile): number {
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
  const totalScore =
    300 +
    paymentHistoryScore +
    utilizationScore +
    accountAgeScore +
    frequencyScore +
    mixScore;

  // Clamp between 300-850
  return Math.min(850, Math.max(300, Math.round(totalScore)));
}

export function getCreditFactors(user: UserProfile): CreditFactors {
  return {
    paymentHistory: calculatePaymentHistory(user),
    creditUtilization: calculateUtilizationScore(user),
    accountAge: calculateAccountAgeScore(user),
    purchaseFrequency: calculateFrequencyScore(user),
    creditMix: calculateCreditMixScore(user),
  };
}

// ============================================================================
// BNPL APPROVAL LOGIC
// ============================================================================

export function calculateMaxPurchaseAmount(
  user: UserProfile
): number {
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

export function determineMaxPlan(
  user: UserProfile,
  amount: number
): '6' | '12' | '24' {
  console.log('user.creditScore', user.creditScore);
  // Higher credit scores get longer terms
  if (user.creditScore >= 720 && amount >= 1000) {
    return '24';
  } else if (user.creditScore >= 600 && amount >= 450) {
    return '12';
  } else {
    return '6';
  }
}

export function comparePlans(
  requested: '6' | '12' | '24',
  max: '6' | '12' | '24'
): '6' | '12' | '24' {
  const planOrder = { '6': 1, '12': 2, '24': 3 };
  return planOrder[requested] <= planOrder[max] ? requested : max;
}

export function getInterestRate(plan: '6' | '12' | '24'): number {
  // Interest rates by term length
  switch (plan) {
    case '6':
      return 0.05; // 5%
    case '12':
      return 0.1; // 10%
    case '24':
      return 0.15; // 15%
  }
}

export function calculateMonthlyPayment(
  amount: number,
  plan: '6' | '12' | '24'
): number {
  const months = parseInt(plan);
  const interestRate = getInterestRate(plan);

  // Simple interest calculation
  const totalWithInterest = amount * (1 + interestRate);
  return Math.round((totalWithInterest / months) * 100) / 100;
}

export function evaluateBNPLApplication(
  user: UserProfile | CreditProfile,
  requestedAmount: number,
  requestedPlan: '6' | '12' | '24'
): ApprovalDecision {
  const denialReasons: string[] = [];
  const conditions: string[] = [];

  // Rule 1: Minimum credit score requirement
  if (user.creditScore < 580) {
    denialReasons.push(
      'Credit score below minimum requirement (580)'
    );
  }

  // Rule 2: Available credit check
  if (user.availableCredit < requestedAmount) {
    denialReasons.push(
      `Insufficient available credit. You have $${user.availableCredit.toFixed(
        2
      )} available, but requested $${requestedAmount.toFixed(2)}`
    );
  }

  // Rule 3: Credit utilization after purchase
  const newUtilization =
    ((user.usedCredit + requestedAmount) / user.creditLimit) * 100;
  if (newUtilization > 95) {
    denialReasons.push(
      'Purchase would exceed safe credit utilization limit'
    );
  }

  // Rule 4: Account age requirement for large purchases
  if (requestedAmount > 1000 && user.accountAge < 90) {
    denialReasons.push(
      'Account too new for purchases over $1,000. Please build purchase history first.'
    );
  }

  // Rule 5: Payment history check
  const paymentHistoryRatio =
    user.onTimePayments /
    Math.max(1, user.onTimePayments + user.latePayments);
  if (paymentHistoryRatio < 0.85 && user.totalPurchases > 0) {
    denialReasons.push(
      'Payment history does not meet our requirements (85% on-time minimum)'
    );
  }

  // Rule 6: Maximum purchase amount based on credit score
  const maxPurchaseAmount = calculateMaxPurchaseAmount(user);
  if (requestedAmount > maxPurchaseAmount) {
    denialReasons.push(
      `Requested amount exceeds maximum for your credit score. Maximum: $${maxPurchaseAmount.toFixed(
        2
      )}`
    );
  }

  // If any denial reasons, reject
  if (denialReasons.length > 0) {
    return {
      approved: false,
      denialReasons,
    };
  }

  // Approved - determine plan restrictions
  const maxPlan = determineMaxPlan(user, requestedAmount);
  const finalPlan = comparePlans(requestedPlan, maxPlan);
  const monthlyPayment = calculateMonthlyPayment(
    requestedAmount,
    finalPlan
  );

  // Add conditions for borderline approvals
  if (user.creditScore < 650) {
    conditions.push('First payment due immediately');
  }

  if (newUtilization > 75) {
    conditions.push(
      'Additional purchases may be restricted until payment is made'
    );
  }

  return {
    approved: true,
    approvedAmount: requestedAmount,
    maxPlan: finalPlan,
    monthlyPayment,
    conditions: conditions.length > 0 ? conditions : undefined,
  };
}

// ============================================================================
// CREDIT MANAGEMENT
// ============================================================================

export function calculateRiskLevel(
  user: UserProfile
): 'low' | 'medium' | 'high' {
  const score = user.creditScore;
  const utilization = user.creditUtilization;

  // High risk: Low score OR high utilization
  if (score < 600 || utilization > 80) return 'high';

  // Medium risk: Medium score OR medium utilization
  if (score < 700 || utilization > 50) return 'medium';

  // Low risk: Good score AND low utilization
  return 'low';
}

export function updateAvailableCredit(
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

export function increaseCreditLimit(user: UserProfile): UserProfile {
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

export function calculatePurchaseImpact(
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
  const newUtilization =
    ((user.usedCredit + purchaseAmount) / user.creditLimit) * 100;
  if (newUtilization > 75) {
    impact -= 10; // High utilization hurts score
  } else if (newUtilization > 50) {
    impact -= 5;
  }

  return impact;
}

// ============================================================================
// PURCHASE TRACKING
// ============================================================================

export function recordPurchase(
  user: UserProfile | CreditProfile,
  orderNumber: string,
  items: CartItem[],
  totalAmount: number,
  paymentMethod: 'one-time' | 'bnpl',
  bnplPlan?: '6' | '12' | '24',
  userId?: string // Optional userId for Clerk users
): PurchaseRecord {
  const creditImpact = calculatePurchaseImpact(
    user,
    totalAmount,
    paymentMethod
  );

  // Use provided userId (for Clerk) or fallback to user.id (for legacy UserProfile)
  const recordUserId = userId || (user as UserProfile).id;

  const purchase: PurchaseRecord = {
    id: `purchase-${Date.now()}`,
    userId: recordUserId,
    orderNumber,
    items,
    totalAmount,
    paymentMethod,
    bnplPlan,
    monthlyPayment: bnplPlan
      ? calculateMonthlyPayment(totalAmount, bnplPlan)
      : undefined,
    purchaseDate: new Date().toISOString(),
    creditImpact,
    status: 'completed',
  };

  // Save to localStorage
  const history = JSON.parse(
    localStorage.getItem('purchase_history') || '[]'
  );
  history.push(purchase);
  localStorage.setItem('purchase_history', JSON.stringify(history));

  return purchase;
}

export function getPurchaseHistory(userId: string): PurchaseRecord[] {
  const history = JSON.parse(
    localStorage.getItem('purchase_history') || '[]'
  );
  return history.filter((p: PurchaseRecord) => p.userId === userId);
}

export function updateUserAfterPurchase(
  user: UserProfile | CreditProfile,
  purchase: PurchaseRecord
): UserProfile | CreditProfile {
  const updated = { ...user };

  // Update purchase stats
  updated.totalPurchases += 1;
  updated.totalSpent += purchase.totalAmount;
  updated.accountAge += 1; // Increment by 1 day for simulation
  updated.onTimePayments += 1; // Assume on-time for simplification

  // Update lastPurchaseAt only if it's a UserProfile
  if ('lastPurchaseAt' in updated) {
    updated.lastPurchaseAt = purchase.purchaseDate;
  }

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

  // Update lastUpdated for CreditProfile
  if ('lastUpdated' in updated) {
    updated.lastUpdated = new Date().toISOString();
  }

  return updated;
}

export function recordBNPLApplication(
  user: UserProfile | CreditProfile,
  requestedAmount: number,
  requestedPlan: '6' | '12' | '24',
  decision: ApprovalDecision,
  userId?: string  // Optional userId for Clerk users
): BNPLApplication {
  // Use provided userId (for Clerk) or fallback to user.id (for legacy UserProfile)
  const recordUserId = userId || (user as UserProfile).id;

  const application: BNPLApplication = {
    id: `app-${Date.now()}`,
    userId: recordUserId,
    requestedAmount,
    requestedPlan,
    creditScoreAtApplication: user.creditScore,
    availableCreditAtApplication: user.availableCredit,
    approved: decision.approved,
    denialReasons: decision.denialReasons,
    approvedAmount: decision.approvedAmount,
    approvedPlan: decision.maxPlan,
    monthlyPayment: decision.monthlyPayment,
    conditions: decision.conditions,
    applicationDate: new Date().toISOString(),
  };

  // Save to localStorage
  const applications = JSON.parse(
    localStorage.getItem('bnpl_applications') || '[]'
  );
  applications.push(application);
  localStorage.setItem(
    'bnpl_applications',
    JSON.stringify(applications)
  );

  return application;
}

// ============================================================================
// USER MANAGEMENT
// ============================================================================

export function getCurrentUser(): UserProfile | null {
  const userId = localStorage.getItem('current_user_id');
  if (!userId) return null;

  const users = JSON.parse(
    localStorage.getItem('user_profiles') || '[]'
  );
  return users.find((u: UserProfile) => u.id === userId) || null;
}

export function setCurrentUser(userId: string): void {
  localStorage.setItem('current_user_id', userId);
}

export function updateUserProfile(user: UserProfile): void {
  const users = JSON.parse(
    localStorage.getItem('user_profiles') || '[]'
  );
  const index = users.findIndex((u: UserProfile) => u.id === user.id);

  if (index !== -1) {
    users[index] = user;
    localStorage.setItem('user_profiles', JSON.stringify(users));
  }
}

export function getAllUsers(): UserProfile[] {
  return JSON.parse(localStorage.getItem('user_profiles') || '[]');
}
