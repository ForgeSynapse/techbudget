import { UserProfile } from '@/types/credit';
import { CreditProfile } from '@/types/user';
import {
  calculatePaymentHistory,
  calculateUtilizationScore,
  calculateAccountAgeScore,
  calculateFrequencyScore,
  calculateCreditMixScore
} from '@/lib/creditEngine';

interface CreditFactorsBreakdownProps {
  user: UserProfile | CreditProfile;
}

export const CreditFactorsBreakdown = ({ user }: CreditFactorsBreakdownProps) => {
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

  const getFactorColor = (score: number, max: number) => {
    const percentage = (score / max) * 100;
    if (percentage >= 80) return 'bg-success';
    if (percentage >= 60) return 'bg-warning';
    if (percentage >= 40) return 'bg-warning/80';
    return 'bg-destructive';
  };

  return (
    <div className="bg-card rounded-xl p-6 shadow-sm border">
      <h3 className="text-lg font-semibold mb-4">Credit Score Factors</h3>
      <p className="text-sm text-muted-foreground mb-6">
        Your credit score is calculated based on these five factors. Improve each factor to boost your overall score.
      </p>

      <div className="space-y-5">
        {factors.map((factor) => (
          <div key={factor.name}>
            <div className="flex justify-between items-center mb-2">
              <div>
                <span className="font-medium text-sm">{factor.name}</span>
                <span className="text-xs text-muted-foreground ml-2">({factor.weight})</span>
              </div>
              <span className="text-sm font-semibold">
                {Math.round(factor.score)}/{factor.max}
              </span>
            </div>

            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getFactorColor(factor.score, factor.max)}`}
                style={{ width: `${(factor.score / factor.max) * 100}%` }}
              />
            </div>

            <div className="text-xs text-muted-foreground mt-1">
              {factor.description}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-secondary border border-border rounded-lg">
        <p className="text-xs font-semibold text-foreground mb-2">💡 Quick Tips</p>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Make all payments on time to maximize payment history</li>
          <li>• Keep credit utilization below 30% for best results</li>
          <li>• Regular purchases build your account history</li>
          <li>• Mix of one-time and BNPL payments improves credit mix</li>
        </ul>
      </div>
    </div>
  );
};
