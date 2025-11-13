# TechBudget Improvement Plan - Phase 3: User Profile & Authentication with Clerk

## Overview

This document outlines Phase 3 improvements focused on implementing **user authentication and stateful profile management** using **Clerk**. This will replace the dummy user system from Phase 2 with real authentication, allowing users to sign up, log in, and maintain persistent profiles across sessions.

**Core Concept**: Users authenticate through Clerk, and their profile data (credit score, purchase history, preferences) is tied to their authenticated account, synced between localStorage and Clerk's user metadata.

---

## Current State vs. Proposed State

| Feature | Current (Phase 2) | Proposed (Phase 3) |
|---------|-------------------|---------------------|
| User Authentication | None (dummy user selector) | Clerk authentication (email, social, magic link) |
| User Profiles | Hardcoded dummy users | Real user profiles created on signup |
| Session Management | Manual localStorage key | Clerk session management |
| Profile Persistence | localStorage only | localStorage + Clerk user metadata |
| User Identification | Dropdown selector | Authenticated user session |
| Sign Up Flow | N/A | Email/password, Google, GitHub, magic link |
| Password Management | N/A | Clerk password management & reset |
| User Settings | None | Profile settings, preferences |
| Multi-device Sync | None | Profiles sync across devices via Clerk |
| Security | None | Clerk security (encryption, session management) |

---

## Priority Levels

### **High Priority** (Must Have)
1. Clerk account setup and integration
2. Sign up / Sign in flow with Clerk components
3. User profile creation on first sign up
4. Clerk user metadata sync with credit profile
5. Protected routes for authenticated users
6. Session-based user identification
7. Sign out functionality

### **Medium Priority** (Should Have)
8. Profile settings page (edit name, email, preferences)
9. Social authentication (Google, GitHub)
10. Magic link authentication
11. User profile avatar management
12. Account deletion flow
13. Credit profile migration from dummy users

### **Low Priority** (Nice to Have)
14. Two-factor authentication (2FA)
15. Email notifications for purchases
16. Activity log (login history, device management)
17. Account verification badges
18. Referral system

---

## 1. Clerk Setup & Configuration (High Priority)

### Installation

```bash
npm install @clerk/clerk-react
```

### Environment Variables

Create `.env.local`:

```bash
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxx
```

### Clerk Provider Setup

```typescript
// src/main.tsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import App from './App';
import './index.css';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Clerk Publishable Key');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <App />
    </ClerkProvider>
  </React.StrictMode>
);
```

### Clerk Dashboard Configuration

**Settings to Configure:**
- **Allowed Sign-up Methods**: Email/Password, Google OAuth, GitHub OAuth, Magic Link
- **Session Duration**: 7 days
- **User Metadata Fields**:
  ```json
  {
    "creditScore": "number",
    "creditLimit": "number",
    "availableCredit": "number",
    "usedCredit": "number",
    "accountAge": "number",
    "totalPurchases": "number",
    "totalSpent": "number",
    "onTimePayments": "number",
    "latePayments": "number",
    "riskLevel": "string"
  }
  ```

---

## 2. User Profile Integration (High Priority)

### Enhanced UserProfile Type

```typescript
// src/types/user.ts

import { UserResource } from '@clerk/types';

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
```

### Initial Credit Profile

```typescript
// src/lib/userDefaults.ts

export function createInitialCreditProfile(): CreditProfile {
  return {
    creditScore: 650,           // Starting score for new users
    creditLimit: 500,           // Initial $500 limit
    availableCredit: 500,
    usedCredit: 0,
    accountAge: 0,
    totalPurchases: 0,
    totalSpent: 0,
    onTimePayments: 0,
    latePayments: 0,
    creditUtilization: 0,
    riskLevel: 'medium',
    lastUpdated: new Date().toISOString()
  };
}

export function createInitialPreferences(): UserPreferences {
  return {
    emailNotifications: true,
    marketingEmails: false,
    defaultPaymentMethod: null,
    favoriteCategory: null,
    currency: 'USD'
  };
}
```

---

## 3. Authentication Flow Components (High Priority)

### Sign In Component

```typescript
// src/components/auth/SignInModal.tsx

import { SignIn } from '@clerk/clerk-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SignInModal = ({ isOpen, onClose }: SignInModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <SignIn
          appearance={{
            elements: {
              rootBox: 'mx-auto',
              card: 'shadow-none'
            }
          }}
          redirectUrl="/"
          afterSignInUrl="/"
        />
      </DialogContent>
    </Dialog>
  );
};
```

### Sign Up Component

```typescript
// src/components/auth/SignUpModal.tsx

import { SignUp } from '@clerk/clerk-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SignUpModal = ({ isOpen, onClose }: SignUpModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <SignUp
          appearance={{
            elements: {
              rootBox: 'mx-auto',
              card: 'shadow-none'
            }
          }}
          redirectUrl="/"
          afterSignUpUrl="/profile/onboarding"
        />
      </DialogContent>
    </Dialog>
  );
};
```

### User Button Component

```typescript
// src/components/auth/UserButton.tsx

import { UserButton as ClerkUserButton, useUser } from '@clerk/clerk-react';
import { Button } from '@/components/ui/button';

interface UserButtonProps {
  onSignInClick: () => void;
}

export const UserButton = ({ onSignInClick }: UserButtonProps) => {
  const { isSignedIn } = useUser();

  if (!isSignedIn) {
    return (
      <Button onClick={onSignInClick} variant="default">
        Sign In
      </Button>
    );
  }

  return (
    <ClerkUserButton
      appearance={{
        elements: {
          avatarBox: 'h-10 w-10'
        }
      }}
      afterSignOutUrl="/"
    />
  );
};
```

---

## 4. User Profile Synchronization (High Priority)

### Clerk Metadata Sync Hook

```typescript
// src/hooks/useUserProfile.ts

import { useUser } from '@clerk/clerk-react';
import { useEffect, useState } from 'react';
import { AppUser, CreditProfile } from '@/types/user';
import { createInitialCreditProfile, createInitialPreferences } from '@/lib/userDefaults';

export function useUserProfile() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn || !user) {
      setProfile(null);
      setIsLoading(false);
      return;
    }

    // Initialize or load profile
    initializeUserProfile(user);
  }, [isLoaded, isSignedIn, user]);

  async function initializeUserProfile(clerkUser: any) {
    try {
      // Check if user already has credit profile in metadata
      let creditProfile = clerkUser.publicMetadata?.creditProfile as CreditProfile;
      let preferences = clerkUser.publicMetadata?.preferences as UserPreferences;

      // If new user, create initial profile
      if (!creditProfile) {
        creditProfile = createInitialCreditProfile();
        preferences = createInitialPreferences();

        // Save to Clerk
        await clerkUser.update({
          publicMetadata: {
            creditProfile,
            preferences
          }
        });
      }

      // Build AppUser object
      const appUser: AppUser = {
        clerkId: clerkUser.id,
        email: clerkUser.emailAddresses[0]?.emailAddress || '',
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
        imageUrl: clerkUser.imageUrl,
        creditProfile,
        preferences,
        createdAt: clerkUser.createdAt
      };

      setProfile(appUser);

      // Also sync to localStorage for backward compatibility
      syncToLocalStorage(appUser);
    } catch (error) {
      console.error('Error initializing user profile:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function updateCreditProfile(updates: Partial<CreditProfile>) {
    if (!user || !profile) return;

    const updatedProfile = {
      ...profile.creditProfile,
      ...updates,
      lastUpdated: new Date().toISOString()
    };

    try {
      // Update Clerk metadata
      await user.update({
        publicMetadata: {
          ...user.publicMetadata,
          creditProfile: updatedProfile
        }
      });

      // Update local state
      setProfile({
        ...profile,
        creditProfile: updatedProfile
      });

      // Sync to localStorage
      syncToLocalStorage({
        ...profile,
        creditProfile: updatedProfile
      });
    } catch (error) {
      console.error('Error updating credit profile:', error);
      throw error;
    }
  }

  async function updatePreferences(updates: Partial<UserPreferences>) {
    if (!user || !profile) return;

    const updatedPreferences = {
      ...profile.preferences,
      ...updates
    };

    try {
      await user.update({
        publicMetadata: {
          ...user.publicMetadata,
          preferences: updatedPreferences
        }
      });

      setProfile({
        ...profile,
        preferences: updatedPreferences
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
      throw error;
    }
  }

  function syncToLocalStorage(appUser: AppUser) {
    // Maintain backward compatibility with Phase 2
    localStorage.setItem('current_user_id', appUser.clerkId);
    localStorage.setItem('current_user_profile', JSON.stringify(appUser));
  }

  return {
    profile,
    isLoading,
    isSignedIn,
    updateCreditProfile,
    updatePreferences,
    refreshProfile: () => user?.reload()
  };
}
```

---

## 5. Protected Routes (High Priority)

### Route Protection Component

```typescript
// src/components/auth/ProtectedRoute.tsx

import { useUser } from '@clerk/clerk-react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export const ProtectedRoute = ({
  children,
  redirectTo = '/'
}: ProtectedRouteProps) => {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};
```

### Updated App Routes

```typescript
// src/App.tsx

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />

        {/* Protected Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/onboarding"
          element={
            <ProtectedRoute>
              <ProfileOnboarding />
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchase"
          element={
            <ProtectedRoute>
              <Purchase />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 6. Updated Navigation with Auth (High Priority)

### Header Component with Authentication

```typescript
// src/components/Header.tsx

import { useState } from 'react';
import { useUser } from '@clerk/clerk-react';
import { UserButton } from '@/components/auth/UserButton';
import { SignInModal } from '@/components/auth/SignInModal';
import { SignUpModal } from '@/components/auth/SignUpModal';
import { Link } from 'react-router-dom';
import { CreditCard, User, ShoppingCart } from 'lucide-react';

export const Header = () => {
  const { isSignedIn } = useUser();
  const [showSignIn, setShowSignIn] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);

  return (
    <>
      <header className="border-b bg-background sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">TechBudget</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-sm font-medium hover:text-primary">
                Browse
              </Link>
              {isSignedIn && (
                <>
                  <Link to="/profile" className="text-sm font-medium hover:text-primary">
                    Profile
                  </Link>
                  <Link to="/orders" className="text-sm font-medium hover:text-primary">
                    Orders
                  </Link>
                </>
              )}
            </nav>

            {/* Auth Section */}
            <div className="flex items-center gap-4">
              {!isSignedIn && (
                <button
                  onClick={() => setShowSignUp(true)}
                  className="text-sm font-medium hover:text-primary"
                >
                  Sign Up
                </button>
              )}
              <UserButton onSignInClick={() => setShowSignIn(true)} />
            </div>
          </div>
        </div>
      </header>

      <SignInModal isOpen={showSignIn} onClose={() => setShowSignIn(false)} />
      <SignUpModal isOpen={showSignUp} onClose={() => setShowSignUp(false)} />
    </>
  );
};
```

---

## 7. Profile Onboarding Flow (Medium Priority)

### Onboarding Component

```typescript
// src/pages/ProfileOnboarding.tsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserProfile } from '@/hooks/useUserProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';

export const ProfileOnboarding = () => {
  const navigate = useNavigate();
  const { profile, updatePreferences } = useUserProfile();
  const [step, setStep] = useState(1);
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    marketingEmails: false,
    favoriteCategory: ''
  });

  const handleComplete = async () => {
    await updatePreferences(preferences);
    navigate('/profile');
  };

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
          {step === 1 && (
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
                  <Label>What are you interested in?</Label>
                  <Input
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

              <Button onClick={handleComplete} className="w-full" size="lg">
                Complete Setup
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
```

---

## 8. Updated BNPL Modal with Auth (High Priority)

### BNPL Modal with Clerk User

```typescript
// src/components/BNPLModal.tsx (Updated)

import { useUserProfile } from '@/hooks/useUserProfile';
import { evaluateBNPLApplication } from '@/lib/creditEngine';
import { useState, useEffect } from 'react';

export const BNPLModal = ({ computer, isOpen, onClose }) => {
  const { profile, isSignedIn, updateCreditProfile } = useUserProfile();
  const [selectedPlan, setSelectedPlan] = useState<'6' | '12' | '24'>('12');
  const [evaluation, setEvaluation] = useState(null);

  useEffect(() => {
    if (isOpen && profile && computer) {
      const result = evaluateBNPLApplication(
        profile.creditProfile,
        computer.price,
        selectedPlan
      );
      setEvaluation(result);
    }
  }, [isOpen, profile, computer, selectedPlan]);

  const handleConfirm = async () => {
    if (!evaluation?.approved || !profile) return;

    // Update credit profile after approval
    await updateCreditProfile({
      usedCredit: profile.creditProfile.usedCredit + computer.price,
      availableCredit: profile.creditProfile.availableCredit - computer.price,
      creditUtilization: Math.round(
        ((profile.creditProfile.usedCredit + computer.price) /
         profile.creditProfile.creditLimit) * 100
      )
    });

    // Navigate to purchase
    navigate('/purchase', {
      state: {
        computer,
        bnplApproval: evaluation
      }
    });
  };

  if (!isSignedIn) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <DialogTitle>Sign In Required</DialogTitle>
          <p>Please sign in to apply for Buy Now, Pay Later.</p>
          <Button onClick={() => {
            onClose();
            // Trigger sign in modal
          }}>
            Sign In
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  // ... rest of BNPL modal implementation
};
```

---

## 9. Profile Settings Page (Medium Priority)

### Settings Component

```typescript
// src/pages/ProfileSettings.tsx

import { useState } from 'react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useUser } from '@clerk/clerk-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export const ProfileSettings = () => {
  const { user } = useUser();
  const { profile, updatePreferences } = useUserProfile();
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);

      await user?.update({
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string
      });

      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdatePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);

      await updatePreferences({
        emailNotifications: formData.get('emailNotifications') === 'on',
        marketingEmails: formData.get('marketingEmails') === 'on'
      });

      toast.success('Preferences updated successfully');
    } catch (error) {
      toast.error('Failed to update preferences');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      <Tabs defaultValue="profile">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      name="firstName"
                      defaultValue={user?.firstName || ''}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      name="lastName"
                      defaultValue={user?.lastName || ''}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    defaultValue={user?.emailAddresses[0]?.emailAddress}
                    disabled
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Email cannot be changed here. Use Clerk dashboard.
                  </p>
                </div>

                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Manage how you receive updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdatePreferences} className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="emailNotifications"
                      name="emailNotifications"
                      defaultChecked={profile?.preferences.emailNotifications}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="emailNotifications" className="font-normal">
                      Order updates and payment reminders
                    </Label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="marketingEmails"
                      name="marketingEmails"
                      defaultChecked={profile?.preferences.marketingEmails}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="marketingEmails" className="font-normal">
                      Promotional emails and deals
                    </Label>
                  </div>
                </div>

                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Preferences'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>
                Manage your password and security options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Security settings are managed through Clerk. Click below to manage your password,
                two-factor authentication, and connected accounts.
              </p>
              <Button
                onClick={() => user?.createEmailCode({ strategy: 'email_code' })}
                variant="outline"
              >
                Manage Security Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
```

---

## 10. User Flows

### Flow 1: New User Sign Up

```
1. User visits TechBudget
2. Clicks "Sign Up" in header
3. SignUpModal opens with Clerk UI
4. User chooses sign-up method:
   - Email/Password
   - Google OAuth
   - GitHub OAuth
   - Magic Link
5. Clerk creates user account
6. useUserProfile hook detects new user
7. Creates initial credit profile:
   - creditScore: 650
   - creditLimit: $500
   - availableCredit: $500
8. Saves to Clerk publicMetadata
9. Redirects to /profile/onboarding
10. User completes onboarding:
    - Sets preferences
    - Chooses favorite category
    - Opts in/out of emails
11. Redirects to main page
12. User can now browse and make purchases
```

### Flow 2: Existing User Sign In

```
1. User visits TechBudget
2. Clicks "Sign In" in header
3. SignInModal opens with Clerk UI
4. User enters credentials
5. Clerk authenticates user
6. useUserProfile hook loads profile:
   - Fetches creditProfile from Clerk metadata
   - Fetches preferences from Clerk metadata
7. Syncs to localStorage for compatibility
8. User sees personalized experience:
   - Credit score in header
   - Available credit displayed
   - Purchase history accessible
```

### Flow 3: BNPL with Authentication

```
1. Authenticated user selects computer ($899)
2. Clicks "Buy Now, Pay Later"
3. BNPLModal checks authentication
4. Loads user's credit profile from Clerk
5. Evaluates BNPL application:
   - Credit score: 720
   - Available credit: $2800
   - ✓ Approved for 12-month plan
6. Shows approval with monthly payment
7. User confirms
8. Updates credit profile:
   - usedCredit: +$899
   - availableCredit: -$899
9. Saves updated profile to Clerk metadata
10. Records purchase in localStorage
11. Navigates to checkout
```

### Flow 4: Profile Update Flow

```
1. User navigates to /profile/settings
2. ProtectedRoute verifies authentication
3. Loads current profile from Clerk
4. User updates first/last name
5. Calls user.update() from Clerk
6. Clerk updates user data
7. UI reflects changes immediately
8. Toast notification confirms success
9. Profile data synced across all tabs/devices
```

---

## 11. Implementation Checklist

### High Priority
- [ ] Install @clerk/clerk-react package
- [ ] Create Clerk account and get API keys
- [ ] Add VITE_CLERK_PUBLISHABLE_KEY to .env.local
- [ ] Wrap app with ClerkProvider in main.tsx
- [ ] Create user types in src/types/user.ts
- [ ] Create useUserProfile hook
- [ ] Create SignInModal component
- [ ] Create SignUpModal component
- [ ] Create UserButton component
- [ ] Create ProtectedRoute component
- [ ] Update App.tsx with protected routes
- [ ] Update Header with authentication
- [ ] Update BNPLModal to require auth
- [ ] Configure Clerk dashboard (OAuth, metadata fields)

### Medium Priority
- [ ] Create ProfileOnboarding page
- [ ] Create ProfileSettings page
- [ ] Add Google OAuth in Clerk dashboard
- [ ] Add GitHub OAuth in Clerk dashboard
- [ ] Enable magic link authentication
- [ ] Add avatar upload functionality
- [ ] Create account deletion flow
- [ ] Add "Switch Account" for testing (dev only)

### Low Priority
- [ ] Enable two-factor authentication
- [ ] Add email notification system
- [ ] Create activity log page
- [ ] Add account verification badges
- [ ] Implement referral system

---

## 12. Testing Scenarios

### Scenario 1: New User Registration
- **Action**: Sign up with email/password
- **Expected**:
  - ✓ Account created in Clerk
  - ✓ Credit profile initialized (score: 650, limit: $500)
  - ✓ Redirected to onboarding
  - ✓ Preferences saved
  - ✓ Data synced to Clerk metadata

### Scenario 2: Social Sign Up (Google)
- **Action**: Sign up with Google OAuth
- **Expected**:
  - ✓ Google auth flow completes
  - ✓ User created with Google email
  - ✓ Profile auto-created
  - ✓ Avatar from Google account
  - ✓ Onboarding shown

### Scenario 3: Sign In and Resume Session
- **Action**: Sign in with existing account
- **Expected**:
  - ✓ Authentication successful
  - ✓ Credit profile loaded from Clerk
  - ✓ Purchase history displayed
  - ✓ Session persists across page refreshes
  - ✓ User stays signed in for 7 days

### Scenario 4: Protected Route Access
- **Action**: Unauthenticated user tries to access /profile
- **Expected**:
  - ✓ Redirected to home page
  - ✓ Sign in modal does NOT automatically open
  - ✓ User can click "Sign In" button
  - ✓ After sign in, redirected back to /profile

### Scenario 5: Profile Update and Sync
- **Action**: User updates name and email preferences
- **Expected**:
  - ✓ Changes saved to Clerk immediately
  - ✓ Toast notification appears
  - ✓ Changes reflected in UI
  - ✓ Changes persist after reload
  - ✓ Changes sync across devices

### Scenario 6: BNPL Requires Authentication
- **Action**: Anonymous user clicks "Buy Now, Pay Later"
- **Expected**:
  - ✓ Modal shows "Sign In Required" message
  - ✓ User prompted to sign in
  - ✓ After sign in, BNPL application proceeds
  - ✓ Credit check runs automatically

---

## 13. Clerk Configuration Details

### User Metadata Schema

Configure in Clerk Dashboard → User & Authentication → Metadata:

```json
{
  "publicMetadata": {
    "creditProfile": {
      "creditScore": 650,
      "creditLimit": 500,
      "availableCredit": 500,
      "usedCredit": 0,
      "accountAge": 0,
      "totalPurchases": 0,
      "totalSpent": 0,
      "onTimePayments": 0,
      "latePayments": 0,
      "creditUtilization": 0,
      "riskLevel": "medium",
      "lastUpdated": "2025-01-13T00:00:00Z"
    },
    "preferences": {
      "emailNotifications": true,
      "marketingEmails": false,
      "defaultPaymentMethod": null,
      "favoriteCategory": null,
      "currency": "USD"
    }
  }
}
```

### OAuth Configuration

**Google OAuth:**
- Enable in Clerk Dashboard → Social Connections
- Add authorized redirect URI: `http://localhost:8080`
- Production: `https://yourdomain.com`

**GitHub OAuth:**
- Enable in Clerk Dashboard → Social Connections
- Create GitHub OAuth App
- Add Client ID and Secret to Clerk

---

## 14. Migration Strategy (From Phase 2 to Phase 3)

### Migrating Dummy Users to Real Accounts

```typescript
// src/lib/migration.ts

export async function migrateDummyUser(
  dummyUserId: string,
  clerkUserId: string,
  clerkUser: any
) {
  // Get dummy user data from localStorage
  const dummyUsers = JSON.parse(localStorage.getItem('user_profiles') || '[]');
  const dummyUser = dummyUsers.find((u: any) => u.id === dummyUserId);

  if (!dummyUser) return;

  // Convert dummy credit profile to real profile
  const creditProfile: CreditProfile = {
    creditScore: dummyUser.creditScore,
    creditLimit: dummyUser.creditLimit,
    availableCredit: dummyUser.availableCredit,
    usedCredit: dummyUser.usedCredit,
    accountAge: dummyUser.accountAge,
    totalPurchases: dummyUser.totalPurchases,
    totalSpent: dummyUser.totalSpent,
    onTimePayments: dummyUser.onTimePayments,
    latePayments: dummyUser.latePayments,
    creditUtilization: dummyUser.creditUtilization,
    riskLevel: dummyUser.riskLevel,
    lastUpdated: new Date().toISOString()
  };

  // Save to Clerk metadata
  await clerkUser.update({
    publicMetadata: {
      creditProfile,
      preferences: createInitialPreferences(),
      migratedFrom: dummyUserId,
      migratedAt: new Date().toISOString()
    }
  });

  // Migrate purchase history
  const purchaseHistory = JSON.parse(localStorage.getItem('purchase_history') || '[]');
  const userPurchases = purchaseHistory.filter((p: any) => p.userId === dummyUserId);

  // Update purchase history with new Clerk ID
  const updatedHistory = purchaseHistory.map((p: any) =>
    p.userId === dummyUserId ? { ...p, userId: clerkUserId } : p
  );

  localStorage.setItem('purchase_history', JSON.stringify(updatedHistory));

  console.log(`Migrated dummy user ${dummyUserId} to Clerk user ${clerkUserId}`);
  console.log(`Migrated ${userPurchases.length} purchases`);
}
```

---

## Summary

This improvement plan establishes a complete authentication and user profile system using Clerk. Key features include:

1. **Clerk Authentication** - Email/password, Google, GitHub, and magic link sign-in
2. **Stateful Profiles** - User data persists across sessions and devices via Clerk metadata
3. **Protected Routes** - Authentication-required pages for profile and checkout
4. **Credit Profile Sync** - Seamless integration between Clerk metadata and local state
5. **Onboarding Flow** - Guided setup for new users
6. **Profile Management** - Settings page for updating user information and preferences
7. **Backward Compatibility** - Maintains localStorage sync for Phase 2 features
8. **Migration Path** - Tools to migrate from dummy users to real authenticated accounts

All authentication is handled securely by Clerk, providing enterprise-grade security, session management, and user experience while maintaining the credit scoring features from Phase 2.
