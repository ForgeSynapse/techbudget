import { SignIn, SignUp } from '@clerk/clerk-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'sign-in' | 'sign-up';
  onModeChange: (mode: 'sign-in' | 'sign-up') => void;
}

export const AuthModal = ({ isOpen, onClose, mode, onModeChange }: AuthModalProps) => {
  // Handle link clicks to switch between sign-in and sign-up
  const handleLinkClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    const link = target.closest('a[href*="sign-up"], a[href*="sign-in"]');

    if (link) {
      e.preventDefault();
      const href = link.getAttribute('href') || '';

      if (href.includes('sign-up') && mode === 'sign-in') {
        onModeChange('sign-up');
      } else if (href.includes('sign-in') && mode === 'sign-up') {
        onModeChange('sign-in');
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="sm:max-w-md"
        onClick={handleLinkClick as any}
      >
        {mode === 'sign-in' ? (
          <SignIn
            appearance={{
              elements: {
                rootBox: 'mx-auto',
                card: 'shadow-none'
              }
            }}
            redirectUrl="/"
            afterSignInUrl="/"
            signUpUrl="#sign-up"
          />
        ) : (
          <SignUp
            appearance={{
              elements: {
                rootBox: 'mx-auto',
                card: 'shadow-none'
              }
            }}
            redirectUrl="/"
            afterSignUpUrl="/profile/onboarding"
            signInUrl="#sign-in"
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
