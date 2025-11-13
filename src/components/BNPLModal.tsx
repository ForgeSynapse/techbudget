import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Computer } from '@/types/computer';
import {
  CheckCircle2,
  Loader2,
  XCircle,
  AlertCircle,
  Lightbulb,
  TrendingUp,
} from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useUserProfile } from '@/hooks/use-user-profile';
import {
  evaluateBNPLApplication,
  recordBNPLApplication,
} from '@/lib/creditEngine';
import { ApprovalDecision } from '@/types/credit';

interface BNPLModalProps {
  computer: Computer | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BNPLModal = ({
  computer,
  isOpen,
  onClose,
}: BNPLModalProps) => {
  const navigate = useNavigate();
  const { profile, isSignedIn, updateCreditProfile } =
    useUserProfile();
  const [step, setStep] = useState<
    'sign-in' | 'plan-selection' | 'processing' | 'decision'
  >('plan-selection');
  const [selectedPlan, setSelectedPlan] = useState<'6' | '12' | '24'>(
    '12'
  );
  const [evaluationResult, setEvaluationResult] =
    useState<ApprovalDecision | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Check if user is signed in
      if (!isSignedIn) {
        setStep('sign-in');
      } else {
        setStep('plan-selection');
      }
      setSelectedPlan('12');
      setEvaluationResult(null);
    }
  }, [isOpen, isSignedIn]);

  if (!computer) return null;

  const finalPrice = computer.discount
    ? computer.price - (computer.price * computer.discount) / 100
    : computer.price;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setStep('processing');

    // Simulate processing (evaluate credit)
    setTimeout(() => {
      const result = evaluateBNPLApplication(
        profile.creditProfile,
        finalPrice,
        selectedPlan
      );
      setEvaluationResult(result);

      // Record the application with Clerk user ID
      recordBNPLApplication(
        profile.creditProfile,
        finalPrice,
        selectedPlan,
        result,
        profile.clerkId
      );

      setStep('decision');
    }, 2000);
  };

  const handleClose = () => {
    setStep('plan-selection');
    setSelectedPlan('12');
    setEvaluationResult(null);
    onClose();
  };

  const getPlanInterestRate = (plan: '6' | '12' | '24') => {
    switch (plan) {
      case '6':
        return '5%';
      case '12':
        return '10%';
      case '24':
        return '15%';
    }
  };

  const getMonthlyPayment = (plan: '6' | '12' | '24') => {
    const months = parseInt(plan);
    const interestRate =
      plan === '6' ? 0.05 : plan === '12' ? 0.1 : 0.15;
    const totalWithInterest = finalPrice * (1 + interestRate);
    return (totalWithInterest / months).toFixed(2);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        {step === 'sign-in' && (
          <div className="py-6">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-center text-2xl">
                Sign In Required
              </DialogTitle>
            </DialogHeader>

            <div className="mb-6 flex justify-center">
              <div className="rounded-full bg-primary/10 p-4">
                <AlertCircle className="h-16 w-16 text-primary" />
              </div>
            </div>

            <p className="text-center mb-6">
              Please sign in to apply for Buy Now, Pay Later
              financing.
            </p>

            <div className="space-y-2">
              <Button
                className="w-full"
                onClick={() => {
                  handleClose();
                  // Dispatch custom event to trigger sign-in modal in Navbar
                  window.dispatchEvent(new CustomEvent('openSignIn'));
                }}
              >
                Sign In
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleClose}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {step === 'plan-selection' && (
          <>
            <DialogHeader>
              <DialogTitle>Buy Now, Pay Later</DialogTitle>
            </DialogHeader>

            <div className="mb-4 p-4 bg-secondary rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">
                Purchasing
              </p>
              <p className="font-semibold">{computer.name}</p>
              <p className="text-2xl font-bold mt-2">
                ${finalPrice.toFixed(2)}
              </p>
            </div>

            {profile && (
              <div className="mb-4 p-4 bg-secondary border border-border rounded-lg">
                <div className="flex items-start gap-2">
                  <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Your Credit Profile
                    </p>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Score:</span>{' '}
                        <span className="font-semibold">
                          {profile.creditProfile.creditScore}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          Available:
                        </span>{' '}
                        <span className="font-semibold">
                          $
                          {profile.creditProfile.availableCredit.toFixed(
                            2
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-base font-semibold mb-3 block">
                  Choose Your Payment Plan
                </Label>
                <RadioGroup
                  value={selectedPlan}
                  onValueChange={(value) =>
                    setSelectedPlan(value as '6' | '12' | '24')
                  }
                >
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-secondary cursor-pointer">
                      <RadioGroupItem value="6" id="plan-6" />
                      <Label
                        htmlFor="plan-6"
                        className="flex-1 cursor-pointer"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-semibold">
                              6 months
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {getPlanInterestRate('6')} interest
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">
                              ${getMonthlyPayment('6')}/mo
                            </div>
                          </div>
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-secondary cursor-pointer">
                      <RadioGroupItem value="12" id="plan-12" />
                      <Label
                        htmlFor="plan-12"
                        className="flex-1 cursor-pointer"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-semibold">
                              12 months
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {getPlanInterestRate('12')} interest
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">
                              ${getMonthlyPayment('12')}/mo
                            </div>
                          </div>
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-secondary cursor-pointer">
                      <RadioGroupItem value="24" id="plan-24" />
                      <Label
                        htmlFor="plan-24"
                        className="flex-1 cursor-pointer"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-semibold">
                              24 months
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {getPlanInterestRate('24')} interest
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">
                              ${getMonthlyPayment('24')}/mo
                            </div>
                          </div>
                        </div>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <Button type="submit" className="w-full">
                Check Eligibility
              </Button>
            </form>

            <p className="text-xs text-muted-foreground text-center">
              Checking eligibility won't affect your credit score
            </p>
          </>
        )}

        {step === 'processing' && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-semibold">
              Processing your application...
            </p>
            <p className="text-sm text-muted-foreground">
              Evaluating your credit profile
            </p>
          </div>
        )}

        {step === 'decision' && evaluationResult && (
          <>
            {evaluationResult.approved ? (
              <div className="py-6">
                <div className="mb-6 flex justify-center">
                  <div className="rounded-full bg-success/10 p-4">
                    <CheckCircle2 className="h-16 w-16 text-success" />
                  </div>
                </div>

                <DialogHeader className="mb-4">
                  <DialogTitle className="text-center text-2xl">
                    Congratulations!
                  </DialogTitle>
                </DialogHeader>

                <p className="text-center text-lg mb-6">
                  You're approved for $
                  {evaluationResult.approvedAmount?.toFixed(2)}
                </p>

                <div className="bg-secondary rounded-lg p-4 mb-6">
                  <p className="text-sm text-muted-foreground mb-2">
                    Your Payment Plan
                  </p>
                  <p className="text-3xl font-bold mb-1">
                    ${evaluationResult.monthlyPayment}/mo
                  </p>
                  <p className="text-sm text-muted-foreground">
                    for {evaluationResult.maxPlan} months at{' '}
                    {getPlanInterestRate(evaluationResult.maxPlan!)}{' '}
                    interest
                  </p>
                </div>

                {evaluationResult.conditions &&
                  evaluationResult.conditions.length > 0 && (
                    <Alert className="mb-6">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Important Conditions</AlertTitle>
                      <AlertDescription>
                        <ul className="list-disc pl-4 mt-2 text-sm">
                          {evaluationResult.conditions.map(
                            (condition, i) => (
                              <li key={i}>{condition}</li>
                            )
                          )}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                <div className="space-y-2">
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={async () => {
                      // Update credit profile with the approved amount
                      if (
                        profile &&
                        evaluationResult.approvedAmount
                      ) {
                        try {
                          await updateCreditProfile({
                            usedCredit:
                              profile.creditProfile.usedCredit +
                              evaluationResult.approvedAmount,
                            availableCredit:
                              profile.creditProfile.availableCredit -
                              evaluationResult.approvedAmount,
                            creditUtilization: Math.round(
                              ((profile.creditProfile.usedCredit +
                                evaluationResult.approvedAmount) /
                                profile.creditProfile.creditLimit) *
                                100
                            ),
                          });
                        } catch (error) {
                          console.error(
                            'Failed to update credit profile:',
                            error
                          );
                        }
                      }

                      handleClose();
                      navigate('/purchase', {
                        state: {
                          computer,
                          bnplApproval: {
                            plan: evaluationResult.maxPlan,
                            monthlyPayment:
                              evaluationResult.monthlyPayment,
                            approvedAmount:
                              evaluationResult.approvedAmount,
                          },
                        },
                      });
                    }}
                  >
                    Complete Purchase
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleClose}
                  >
                    Maybe Later
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-6">
                <div className="mb-6 flex justify-center">
                  <div className="rounded-full bg-destructive/10 p-4">
                    <XCircle className="h-16 w-16 text-destructive" />
                  </div>
                </div>

                <DialogHeader className="mb-4">
                  <DialogTitle className="text-center text-2xl">
                    Application Denied
                  </DialogTitle>
                </DialogHeader>

                <p className="text-center mb-6">
                  We're unable to approve your application at this
                  time.
                </p>

                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
                  <h4 className="font-semibold mb-2 text-destructive">
                    Reasons:
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-sm text-destructive/80">
                    {evaluationResult.denialReasons?.map(
                      (reason, i) => (
                        <li key={i}>{reason}</li>
                      )
                    )}
                  </ul>
                </div>

                <Alert className="mb-6">
                  <Lightbulb className="h-4 w-4" />
                  <AlertTitle>Ways to Improve</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc pl-4 mt-2 text-sm">
                      <li>
                        Build credit history with smaller purchases
                      </li>
                      <li>
                        Make on-time payments to improve credit score
                      </li>
                      <li>Reduce credit utilization below 50%</li>
                      <li>
                        Consider one-time payment for this purchase
                      </li>
                    </ul>
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Button
                    className="w-full"
                    onClick={() => {
                      handleClose();
                      navigate('/purchase', { state: { computer } });
                    }}
                  >
                    Pay in Full Instead
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleClose}
                  >
                    Close
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
