import { dummyUsers } from "@/data/dummyUsers";

/**
 * Initialize localStorage with dummy user data on first load
 * This should be called once when the app starts
 */
export function initializeUserData(): void {
  // Check if data already exists
  const existingUsers = localStorage.getItem('user_profiles');

  if (!existingUsers) {
    // Initialize user profiles
    localStorage.setItem('user_profiles', JSON.stringify(dummyUsers));

    // Set default user (user-5 - New User)
    localStorage.setItem('current_user_id', 'user-5');

    // Initialize empty purchase history
    localStorage.setItem('purchase_history', JSON.stringify([]));

    // Initialize empty BNPL applications
    localStorage.setItem('bnpl_applications', JSON.stringify([]));

    console.log('✅ User data initialized with dummy profiles');
  }
}

/**
 * Reset all user data (useful for testing)
 */
export function resetUserData(): void {
  localStorage.removeItem('user_profiles');
  localStorage.removeItem('current_user_id');
  localStorage.removeItem('purchase_history');
  localStorage.removeItem('bnpl_applications');

  // Re-initialize
  initializeUserData();

  console.log('🔄 User data reset to defaults');
}
