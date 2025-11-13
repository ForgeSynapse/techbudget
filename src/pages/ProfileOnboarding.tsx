import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserProfile } from '@/hooks/use-user-profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfileOnboarding() {
  const navigate = useNavigate();
  const { profile, updatePreferences, isLoading } = useUserProfile();
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    marketingEmails: false,
    favoriteCategory: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleComplete = async () => {
    setIsSaving(true);
    try {
      await updatePreferences(preferences);
      toast.success('Profile setup completed!');
      navigate('/profile');
    } catch (error) {
      toast.error('Failed to save preferences');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Welcome to TechBudget!</CardTitle>
          <CardDescription>
            Let's set up your profile and credit account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
                <h3 className="font-semibold text-green-900">
                  Your Credit Profile is Ready!
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Credit Score</p>
                  <p className="text-2xl font-bold text-green-900">
                    {profile?.creditProfile.creditScore}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Credit Limit</p>
                  <p className="text-2xl font-bold text-green-900">
                    ${profile?.creditProfile.creditLimit}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="favoriteCategory">What are you interested in?</Label>
                <Input
                  id="favoriteCategory"
                  placeholder="e.g., Gaming, Work, Students"
                  value={preferences.favoriteCategory}
                  onChange={(e) =>
                    setPreferences({ ...preferences, favoriteCategory: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="emailNotifications"
                    checked={preferences.emailNotifications}
                    onChange={(e) =>
                      setPreferences({ ...preferences, emailNotifications: e.target.checked })
                    }
                    className="h-4 w-4"
                  />
                  <Label htmlFor="emailNotifications" className="font-normal">
                    Send me order updates and payment reminders
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="marketingEmails"
                    checked={preferences.marketingEmails}
                    onChange={(e) =>
                      setPreferences({ ...preferences, marketingEmails: e.target.checked })
                    }
                    className="h-4 w-4"
                  />
                  <Label htmlFor="marketingEmails" className="font-normal">
                    Send me deals and promotions
                  </Label>
                </div>
              </div>
            </div>

            <Button
              onClick={handleComplete}
              className="w-full"
              size="lg"
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Complete Setup'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
