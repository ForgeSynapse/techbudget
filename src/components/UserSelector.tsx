import { useState, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { getCurrentUser, setCurrentUser, getAllUsers } from '@/lib/creditEngine';
import { UserProfile } from '@/types/credit';
import { User } from 'lucide-react';

export const UserSelector = () => {
  const [currentUser, setCurrentUserState] = useState<UserProfile | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = () => {
    const user = getCurrentUser();
    const users = getAllUsers();
    setCurrentUserState(user);
    setAllUsers(users);
  };

  const handleUserChange = (userId: string) => {
    setCurrentUser(userId);
    loadUserData();
    // Trigger page reload to update all components
    window.location.reload();
  };

  const getCreditScoreColor = (score: number) => {
    if (score >= 740) return 'bg-green-100 text-green-800 border-green-300';
    if (score >= 670) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (score >= 580) return 'bg-orange-100 text-orange-800 border-orange-300';
    return 'bg-red-100 text-red-800 border-red-300';
  };

  if (!currentUser) return null;

  return (
    <div className="bg-card rounded-lg border p-4 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <User className="h-5 w-5 text-muted-foreground" />
        <h3 className="text-sm font-semibold">Current User (Testing)</h3>
      </div>

      <Select value={currentUser.id} onValueChange={handleUserChange}>
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {allUsers.map((user) => (
            <SelectItem key={user.id} value={user.id}>
              <div className="flex items-center gap-2">
                <span>{user.name}</span>
                <Badge
                  variant="outline"
                  className={`text-xs ${getCreditScoreColor(user.creditScore)}`}
                >
                  Score: {user.creditScore}
                </Badge>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div>
          <div className="text-muted-foreground text-xs">Credit Score</div>
          <div className="font-semibold">{currentUser.creditScore}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs">Available Credit</div>
          <div className="font-semibold">${currentUser.availableCredit.toFixed(2)}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs">Credit Limit</div>
          <div className="font-semibold">${currentUser.creditLimit.toFixed(2)}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs">Risk Level</div>
          <div className="font-semibold capitalize">{currentUser.riskLevel}</div>
        </div>
      </div>

      <div className="mt-2 text-xs text-muted-foreground">
        Switch users to test different credit scenarios
      </div>
    </div>
  );
};
