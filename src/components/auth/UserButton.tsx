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
