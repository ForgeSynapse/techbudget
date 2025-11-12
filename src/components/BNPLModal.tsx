import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Computer } from "@/types/computer";
import { CheckCircle2, Loader2 } from "lucide-react";

interface BNPLModalProps {
  computer: Computer | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BNPLModal = ({ computer, isOpen, onClose }: BNPLModalProps) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'form' | 'processing' | 'approved'>('form');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    monthlyIncome: '',
    ssn: ''
  });

  if (!computer) return null;

  const finalPrice = computer.discount 
    ? computer.price - (computer.price * computer.discount / 100)
    : computer.price;

  const monthlyPayment = (finalPrice / 12).toFixed(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    
    // Simulate processing
    setTimeout(() => {
      setStep('approved');
    }, 2000);
  };

  const handleClose = () => {
    setStep('form');
    setFormData({ fullName: '', email: '', monthlyIncome: '', ssn: '' });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        {step === 'form' && (
          <>
            <DialogHeader>
              <DialogTitle>Apply for BNPL Credit</DialogTitle>
            </DialogHeader>
            
            <div className="mb-4 p-4 bg-secondary rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Purchasing</p>
              <p className="font-semibold">{computer.name}</p>
              <p className="text-2xl font-bold mt-2">${finalPrice}</p>
              <p className="text-sm text-muted-foreground mt-1">
                12 monthly payments of ${monthlyPayment}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="monthlyIncome">Monthly Income</Label>
                <Input
                  id="monthlyIncome"
                  type="number"
                  required
                  placeholder="2500"
                  value={formData.monthlyIncome}
                  onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="ssn">Last 4 digits of SSN</Label>
                <Input
                  id="ssn"
                  type="text"
                  maxLength={4}
                  required
                  placeholder="1234"
                  value={formData.ssn}
                  onChange={(e) => setFormData({ ...formData, ssn: e.target.value })}
                />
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
            <p className="text-lg font-semibold">Processing your application...</p>
            <p className="text-sm text-muted-foreground">This will only take a moment</p>
          </div>
        )}

        {step === 'approved' && (
          <div className="text-center py-6">
            <div className="mb-6 flex justify-center">
              <div className="rounded-full bg-success/10 p-4">
                <CheckCircle2 className="h-16 w-16 text-success" />
              </div>
            </div>
            
            <h3 className="text-2xl font-bold mb-2">Congratulations!</h3>
            <p className="text-lg mb-6">You're approved for ${finalPrice}</p>
            
            <div className="bg-secondary rounded-lg p-4 mb-6">
              <p className="text-sm text-muted-foreground mb-2">Your Payment Plan</p>
              <p className="text-3xl font-bold mb-1">${monthlyPayment}/mo</p>
              <p className="text-sm text-muted-foreground">for 12 months at 0% APR</p>
            </div>

            <div className="space-y-2">
              <Button 
                className="w-full" 
                size="lg"
                onClick={() => {
                  handleClose();
                  navigate("/purchase", { state: { computer } });
                }}
              >
                Complete Purchase
              </Button>
              <Button variant="outline" className="w-full" onClick={handleClose}>
                Maybe Later
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
