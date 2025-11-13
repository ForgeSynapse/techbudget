import { useUser } from '@clerk/clerk-react';
import { useEffect, useState } from 'react';
import {
  AppUser,
  CreditProfile,
  UserPreferences,
} from '@/types/user';
import {
  createInitialCreditProfile,
  createInitialPreferences,
} from '@/lib/userDefaults';

export function useUserProfile() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeUserProfile = async () => {
      if (!isLoaded) return;

      if (!isSignedIn || !user) {
        setProfile(null);
        setIsLoading(false);
        return;
      }

      try {
        // Check if user already has credit profile in metadata
        let creditProfile = user.unsafeMetadata?.creditProfile as CreditProfile;
        let preferences = user.unsafeMetadata?.preferences as UserPreferences;

        // If new user, create initial profile
        if (!creditProfile) {
          creditProfile = createInitialCreditProfile();
          preferences = createInitialPreferences();

          // Save to Clerk
          await user.update({
            unsafeMetadata: {
              creditProfile,
              preferences,
            },
          });
        }

        // Build AppUser object
        const appUser: AppUser = {
          clerkId: user.id,
          email: user.emailAddresses[0]?.emailAddress || '',
          firstName: user.firstName,
          lastName: user.lastName,
          imageUrl: user.imageUrl,
          creditProfile,
          preferences,
          createdAt: user.createdAt?.toString() || new Date().toISOString(),
        };

        setProfile(appUser);

        // Also sync to localStorage for backward compatibility
        syncToLocalStorage(appUser);
      } catch (error) {
        console.error('Error initializing user profile:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeUserProfile();
  }, [isLoaded, isSignedIn, user]);

  async function updateCreditProfile(
    updates: Partial<CreditProfile>
  ) {
    if (!user || !profile) return;

    const updatedProfile = {
      ...profile.creditProfile,
      ...updates,
      lastUpdated: new Date().toISOString(),
    };

    try {
      // Update Clerk metadata
      await user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          creditProfile: updatedProfile,
        },
      });

      // Update local state
      setProfile({
        ...profile,
        creditProfile: updatedProfile,
      });

      // Sync to localStorage
      syncToLocalStorage({
        ...profile,
        creditProfile: updatedProfile,
      });
    } catch (error) {
      console.error('Error updating credit profile:', error);
      throw error;
    }
  }

  async function updatePreferences(
    updates: Partial<UserPreferences>
  ) {
    if (!user || !profile) return;

    const updatedPreferences = {
      ...profile.preferences,
      ...updates,
    };

    try {
      await user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          preferences: updatedPreferences,
        },
      });

      setProfile({
        ...profile,
        preferences: updatedPreferences,
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
      throw error;
    }
  }

  function syncToLocalStorage(appUser: AppUser) {
    // Maintain backward compatibility with Phase 2
    localStorage.setItem('current_user_id', appUser.clerkId);
    localStorage.setItem(
      'current_user_profile',
      JSON.stringify(appUser)
    );
  }

  return {
    profile,
    isLoading,
    isSignedIn,
    updateCreditProfile,
    updatePreferences,
    refreshProfile: () => user?.reload(),
  };
}
