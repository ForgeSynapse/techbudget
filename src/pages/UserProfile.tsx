import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CreditScoreDisplay } from '@/components/CreditScoreDisplay';
import { CreditFactorsBreakdown } from '@/components/CreditFactorsBreakdown';
import { useUserProfile } from '@/hooks/use-user-profile';
import { getPurchaseHistory } from '@/lib/creditEngine';
import { PurchaseRecord } from '@/types/credit';
import {
  ArrowLeft,
  TrendingUp,
  Calendar,
  DollarSign,
  ShoppingBag,
  Settings,
} from 'lucide-react';

const UserProfile = () => {
  const navigate = useNavigate();
  const { profile, isLoading } = useUserProfile();
  console.log(profile);
  const [purchaseHistory, setPurchaseHistory] = useState<
    PurchaseRecord[]
  >([]);

  useEffect(() => {
    if (profile) {
      // Load purchase history from localStorage (backward compatibility)
      const history = getPurchaseHistory(profile.clerkId);
      setPurchaseHistory(history);
    }
  }, [profile]);

  if (isLoading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Loading user profile...</p>
        </div>
      </div>
    );
  }

  const user = profile.creditProfile;

  const getUtilizationColor = (utilization: number) => {
    if (utilization < 30) return 'text-green-600';
    if (utilization < 50) return 'text-yellow-600';
    if (utilization < 75) return 'text-orange-600';
    return 'text-red-600';
  };

  const getUtilizationBg = (utilization: number) => {
    if (utilization < 30) return 'bg-green-500';
    if (utilization < 50) return 'bg-yellow-500';
    if (utilization < 75) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate('/')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <Link to="/profile/settings">
            <Button variant="outline" size="sm">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {profile.firstName
              ? `${profile.firstName}'s Credit Profile`
              : 'Credit Profile'}
          </h1>
          <p className="text-muted-foreground">
            Manage your credit and view your purchase history
          </p>
        </div>

        {/* Credit Score and Factors */}
        <div className="grid gap-6 lg:grid-cols-2 mb-8">
          <CreditScoreDisplay score={user.creditScore} />
          <CreditFactorsBreakdown user={user} />
        </div>

        {/* Credit Limit Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Credit Limit & Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3 mb-6">
              <div className="text-center p-4 bg-secondary rounded-lg">
                <div className="text-sm text-muted-foreground mb-1">
                  Total Credit Limit
                </div>
                <div className="text-3xl font-bold">
                  ${user.creditLimit.toFixed(2)}
                </div>
              </div>

              <div className="text-center p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-sm text-green-700 mb-1">
                  Available Credit
                </div>
                <div className="text-3xl font-bold text-green-600">
                  ${user.availableCredit.toFixed(2)}
                </div>
              </div>

              <div className="text-center p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="text-sm text-orange-700 mb-1">
                  Used Credit
                </div>
                <div className="text-3xl font-bold text-orange-600">
                  ${user.usedCredit.toFixed(2)}
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium">
                  Credit Utilization
                </span>
                <span
                  className={`font-semibold ${getUtilizationColor(
                    user.creditUtilization
                  )}`}
                >
                  {user.creditUtilization}%
                </span>
              </div>

              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${getUtilizationBg(
                    user.creditUtilization
                  )}`}
                  style={{ width: `${user.creditUtilization}%` }}
                />
              </div>

              <p className="text-xs text-muted-foreground mt-2">
                Recommended: Keep below 30% for optimal credit score
                {user.creditUtilization > 50 && (
                  <span className="text-orange-600 font-semibold ml-1">
                    ⚠️ High utilization may impact your score
                  </span>
                )}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Account Stats */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <ShoppingBag className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {user.totalPurchases}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Total Purchases
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    ${user.totalSpent.toFixed(0)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Total Spent
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {user.onTimePayments}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    On-Time Payments
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold">
                    {Math.floor(user.accountAge / 30)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Months Active
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Purchase History */}
        <Card>
          <CardHeader>
            <CardTitle>Purchase History</CardTitle>
          </CardHeader>
          <CardContent>
            {purchaseHistory.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  No purchases yet
                </p>
                <Button onClick={() => navigate('/')}>
                  Start Shopping
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {purchaseHistory.map((purchase) => (
                  <div
                    key={purchase.id}
                    className="border rounded-lg p-4 hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-semibold text-lg">
                          {purchase.orderNumber}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(
                            purchase.purchaseDate
                          ).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          ${purchase.totalAmount.toFixed(2)}
                        </div>
                        <Badge
                          variant={
                            purchase.paymentMethod === 'one-time'
                              ? 'secondary'
                              : 'default'
                          }
                          className="mt-1"
                        >
                          {purchase.paymentMethod === 'one-time'
                            ? 'Paid in Full'
                            : `BNPL ${purchase.bnplPlan}mo`}
                        </Badge>
                      </div>
                    </div>

                    <div className="text-sm mb-2">
                      <span className="font-medium">
                        {purchase.items.length}
                      </span>{' '}
                      item(s)
                      {purchase.monthlyPayment && (
                        <span className="text-muted-foreground ml-2">
                          • ${purchase.monthlyPayment}/month
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                      <Badge variant="outline" className="capitalize">
                        {purchase.status}
                      </Badge>

                      {purchase.creditImpact !== 0 && (
                        <div className="text-xs">
                          <span className="text-muted-foreground">
                            Credit impact:{' '}
                          </span>
                          <span
                            className={`font-semibold ${
                              purchase.creditImpact > 0
                                ? 'text-green-600'
                                : 'text-red-600'
                            }`}
                          >
                            {purchase.creditImpact > 0 ? '+' : ''}
                            {purchase.creditImpact}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserProfile;
