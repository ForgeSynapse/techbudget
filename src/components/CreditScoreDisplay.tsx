import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface CreditScoreDisplayProps {
  score: number;
  trend?: 'up' | 'down' | 'stable';
  changeAmount?: number;
}

export const CreditScoreDisplay = ({ score, trend, changeAmount }: CreditScoreDisplayProps) => {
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

  const getScoreBgColor = (score: number) => {
    if (score >= 740) return 'bg-green-50 border-green-200';
    if (score >= 670) return 'bg-yellow-50 border-yellow-200';
    if (score >= 580) return 'bg-orange-50 border-orange-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className={`rounded-xl p-6 shadow-sm border ${getScoreBgColor(score)}`}>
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

        {trend && changeAmount !== undefined && changeAmount !== 0 && (
          <div className="flex items-center gap-2">
            {trend === 'up' && <TrendingUp className="h-5 w-5 text-green-600" />}
            {trend === 'down' && <TrendingDown className="h-5 w-5 text-red-600" />}
            {trend === 'stable' && <Minus className="h-5 w-5 text-gray-600" />}
            <span className={
              trend === 'up' ? 'text-green-600 font-semibold' :
              trend === 'down' ? 'text-red-600 font-semibold' :
              'text-gray-600 font-semibold'
            }>
              {changeAmount > 0 ? '+' : ''}{changeAmount}
            </span>
          </div>
        )}
      </div>

      {/* Score Range Visualization */}
      <div className="space-y-2">
        <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="absolute h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"
            style={{ width: '100%' }}
          />
          {/* Score indicator */}
          <div
            className="absolute h-full w-1 bg-gray-900"
            style={{ left: `${((score - 300) / 550) * 100}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>300</span>
          <span className="text-xs">Poor</span>
          <span className="text-xs">Fair</span>
          <span className="text-xs">Good</span>
          <span className="text-xs">Excellent</span>
          <span>850</span>
        </div>
      </div>

      <div className="mt-4 p-3 bg-white/50 rounded-lg">
        <p className="text-xs text-muted-foreground">
          Your credit score determines your eligibility for Buy Now Pay Later options and the maximum amount you can finance.
        </p>
      </div>
    </div>
  );
};
