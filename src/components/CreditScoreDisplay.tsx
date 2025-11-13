import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface CreditScoreDisplayProps {
  score: number;
  trend?: 'up' | 'down' | 'stable';
  changeAmount?: number;
}

export const CreditScoreDisplay = ({ score, trend, changeAmount }: CreditScoreDisplayProps) => {
  const getScoreColor = (score: number) => {
    if (score >= 740) return 'text-success';
    if (score >= 670) return 'text-warning';
    if (score >= 580) return 'text-warning/80';
    return 'text-destructive';
  };

  const getScoreRating = (score: number) => {
    if (score >= 740) return 'Excellent';
    if (score >= 670) return 'Good';
    if (score >= 580) return 'Fair';
    return 'Needs Improvement';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 740) return 'bg-success/10 border-success/20';
    if (score >= 670) return 'bg-warning/10 border-warning/20';
    if (score >= 580) return 'bg-warning/5 border-warning/10';
    return 'bg-destructive/10 border-destructive/20';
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
            {trend === 'up' && <TrendingUp className="h-5 w-5 text-success" />}
            {trend === 'down' && <TrendingDown className="h-5 w-5 text-destructive" />}
            {trend === 'stable' && <Minus className="h-5 w-5 text-muted-foreground" />}
            <span className={
              trend === 'up' ? 'text-success font-semibold' :
              trend === 'down' ? 'text-destructive font-semibold' :
              'text-muted-foreground font-semibold'
            }>
              {changeAmount > 0 ? '+' : ''}{changeAmount}
            </span>
          </div>
        )}
      </div>

      {/* Score Range Visualization */}
      <div className="space-y-2">
        <div className="relative h-3 bg-muted rounded-full overflow-hidden">
          <div
            className="absolute h-full bg-gradient-to-r from-muted via-warning to-success"
            style={{ width: '100%' }}
          />
          {/* Score indicator */}
          <div
            className="absolute h-full w-1 bg-foreground"
            style={{ left: `${((score - 300) / 550) * 100}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>300</span>
          <span className="text-xs">Needs Work</span>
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
