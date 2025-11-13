import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, CheckCircle2, CreditCard, Package, Truck } from "lucide-react";
import { Computer } from "@/types/computer";
import { toast } from "sonner";
import { useUserProfile } from "@/hooks/use-user-profile";
import {
  recordPurchase,
  updateUserAfterPurchase,
  updateUserProfile,
  calculateMonthlyPayment,
  getInterestRate
} from "@/lib/creditEngine";

interface CartItem extends Computer {
  quantity: number;
}

const STORAGE_KEY = "checkout_form_data";

const Purchase = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, updateCreditProfile } = useUserProfile();

  // Support both single computer and cart items
  const computer = location.state?.computer as Computer | undefined;
  const cartItems = location.state?.cartItems as CartItem[] | undefined;
  const bnplApproval = location.state?.bnplApproval; // BNPL approval data

  const [currentStep, setCurrentStep] = useState(1);
  const [showSummary, setShowSummary] = useState(false);

  // Pre-select BNPL plan if approved
  const [paymentPlan, setPaymentPlan] = useState<"one-time" | "6" | "12" | "24">(
    bnplApproval?.plan || "12"
  );

  // Load form data from localStorage or use defaults
  const loadFormData = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      personalDetails: {
        fullName: "",
        email: "",
        phone: "",
      },
      shippingDetails: {
        address: "",
        city: "",
        state: "",
        zipCode: "",
        country: "United States",
      },
      paymentDetails: {
        cardNumber: "",
        cardName: "",
        expiryDate: "",
        cvv: "",
      },
    };
  };

  const [personalDetails, setPersonalDetails] = useState(loadFormData().personalDetails);
  const [shippingDetails, setShippingDetails] = useState(loadFormData().shippingDetails);
  const [paymentDetails, setPaymentDetails] = useState(loadFormData().paymentDetails);

  // Auto-save to localStorage
  useEffect(() => {
    const formData = { personalDetails, shippingDetails, paymentDetails };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  }, [personalDetails, shippingDetails, paymentDetails]);

  // Calculate items for checkout
  const items = computer ? [{ ...computer, quantity: 1 }] : cartItems || [];

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg mb-4">No product selected</p>
          <Button onClick={() => navigate("/")}>Return to Home</Button>
        </div>
      </div>
    );
  }

  const calculateItemPrice = (item: CartItem) => {
    const price = item.discount
      ? item.price * (1 - item.discount / 100)
      : item.price;
    return price * item.quantity;
  };

  const subtotal = items.reduce((sum, item) => sum + calculateItemPrice(item), 0);
  const tax = subtotal * 0.08;
  const shipping = 0;
  const total = subtotal + tax + shipping;

  const getMonthlyPayment = () => {
    if (paymentPlan === "one-time") return null;
    return calculateMonthlyPayment(total, paymentPlan).toFixed(2);
  };

  const getPlanLabel = () => {
    if (paymentPlan === "one-time") return "One-time payment";
    const interestRate = getInterestRate(paymentPlan);
    const interestPercent = (interestRate * 100).toFixed(0);
    return `${paymentPlan} monthly payments at ${interestPercent}% interest`;
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setShowSummary(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleConfirmPurchase = async () => {
    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Prepare order details
    const orderDetails = {
      orderNumber,
      items: items.map((item) => ({
        ...item,
        finalPrice: calculateItemPrice(item) / item.quantity,
      })),
      subtotal,
      tax,
      total,
      paymentPlan,
      personalDetails,
      shippingDetails,
    };

    // Track credit if user exists and is authenticated
    if (profile) {
      const paymentMethod = paymentPlan === "one-time" ? "one-time" : "bnpl";
      const bnplPlan = paymentPlan !== "one-time" ? paymentPlan : undefined;

      // Record purchase with Clerk user ID
      const purchase = recordPurchase(
        profile.creditProfile,
        orderNumber,
        items,
        total,
        paymentMethod,
        bnplPlan,
        profile.clerkId  // Pass Clerk user ID
      );

      // Update user profile (both localStorage and Clerk)
      const updatedCreditProfile = updateUserAfterPurchase(profile.creditProfile, purchase);

      // Update localStorage (for backward compatibility)
      updateUserProfile(updatedCreditProfile);

      // Sync to Clerk
      await updateCreditProfile({
        totalPurchases: updatedCreditProfile.totalPurchases,
        totalSpent: updatedCreditProfile.totalSpent,
        accountAge: updatedCreditProfile.accountAge,
        onTimePayments: updatedCreditProfile.onTimePayments,
        usedCredit: updatedCreditProfile.usedCredit,
        availableCredit: updatedCreditProfile.availableCredit,
        creditUtilization: updatedCreditProfile.creditUtilization,
        creditScore: updatedCreditProfile.creditScore,
        riskLevel: updatedCreditProfile.riskLevel,
      });
    }

    // Clear saved form data
    localStorage.removeItem(STORAGE_KEY);

    toast.success("Order placed successfully!");

    // Navigate to confirmation page
    setTimeout(() => {
      navigate("/order-confirmation", { state: { orderDetails } });
    }, 1000);
  };

  const progressPercentage = ((currentStep - 1) / 3) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Complete Your Purchase</h1>
          {!showSummary && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium">
                  Step {currentStep} of 3
                </span>
                <Progress value={(currentStep / 3) * 100} className="flex-1" />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span className={currentStep >= 1 ? "text-primary font-medium" : ""}>
                  Personal Info
                </span>
                <span className={currentStep >= 2 ? "text-primary font-medium" : ""}>
                  Shipping
                </span>
                <span className={currentStep >= 3 ? "text-primary font-medium" : ""}>
                  Payment
                </span>
              </div>
            </div>
          )}
          {bnplApproval && (
            <Badge variant="secondary" className="mt-2">
              BNPL Approved - {paymentPlan} month plan
            </Badge>
          )}
        </div>

        {!showSummary ? (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1: Personal Details */}
              {currentStep === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                        <span className="text-sm font-bold">1</span>
                      </div>
                      Personal Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        value={personalDetails.fullName}
                        onChange={(e) =>
                          setPersonalDetails({ ...personalDetails, fullName: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={personalDetails.email}
                          onChange={(e) =>
                            setPersonalDetails({ ...personalDetails, email: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={personalDetails.phone}
                          onChange={(e) =>
                            setPersonalDetails({ ...personalDetails, phone: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                      <Button onClick={handleNext} size="lg">
                        Continue to Shipping
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Shipping Details */}
              {currentStep === 2 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                        <span className="text-sm font-bold">2</span>
                      </div>
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="address">Street Address *</Label>
                      <Input
                        id="address"
                        value={shippingDetails.address}
                        onChange={(e) =>
                          setShippingDetails({ ...shippingDetails, address: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          value={shippingDetails.city}
                          onChange={(e) =>
                            setShippingDetails({ ...shippingDetails, city: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="state">State *</Label>
                        <Input
                          id="state"
                          value={shippingDetails.state}
                          onChange={(e) =>
                            setShippingDetails({ ...shippingDetails, state: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="zipCode">ZIP Code *</Label>
                        <Input
                          id="zipCode"
                          value={shippingDetails.zipCode}
                          onChange={(e) =>
                            setShippingDetails({ ...shippingDetails, zipCode: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="country">Country *</Label>
                        <Input
                          id="country"
                          value={shippingDetails.country}
                          onChange={(e) =>
                            setShippingDetails({ ...shippingDetails, country: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                    <div className="flex justify-between gap-3 pt-4">
                      <Button variant="outline" onClick={handleBack}>
                        Back
                      </Button>
                      <Button onClick={handleNext} size="lg">
                        Continue to Payment
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Payment Details */}
              {currentStep === 3 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                        <span className="text-sm font-bold">3</span>
                      </div>
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Payment Plan Selection */}
                    <div>
                      <Label className="mb-3 block">Select Payment Plan</Label>
                      <RadioGroup
                        value={paymentPlan}
                        onValueChange={(value: any) => setPaymentPlan(value)}
                        disabled={!!bnplApproval}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-secondary/50 transition-colors">
                            <RadioGroupItem value="one-time" id="one-time" />
                            <Label htmlFor="one-time" className="flex-1 cursor-pointer">
                              <div className="font-semibold">Pay in Full</div>
                              <div className="text-sm text-muted-foreground">
                                One-time payment of ${total.toFixed(2)}
                              </div>
                            </Label>
                          </div>

                          <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-secondary/50 transition-colors">
                            <RadioGroupItem value="6" id="6-months" />
                            <Label htmlFor="6-months" className="flex-1 cursor-pointer">
                              <div className="font-semibold">6 Monthly Payments</div>
                              <div className="text-sm text-muted-foreground">
                                ${calculateMonthlyPayment(total, '6').toFixed(2)}/month at 5% interest
                              </div>
                            </Label>
                          </div>

                          <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-secondary/50 transition-colors bg-primary/5">
                            <RadioGroupItem value="12" id="12-months" />
                            <Label htmlFor="12-months" className="flex-1 cursor-pointer">
                              <div className="font-semibold">12 Monthly Payments</div>
                              <div className="text-sm text-muted-foreground">
                                ${calculateMonthlyPayment(total, '12').toFixed(2)}/month at 10% interest
                              </div>
                              <div className="text-xs text-primary font-medium mt-1">
                                Most Popular
                              </div>
                            </Label>
                          </div>

                          <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-secondary/50 transition-colors">
                            <RadioGroupItem value="24" id="24-months" />
                            <Label htmlFor="24-months" className="flex-1 cursor-pointer">
                              <div className="font-semibold">24 Monthly Payments</div>
                              <div className="text-sm text-muted-foreground">
                                ${calculateMonthlyPayment(total, '24').toFixed(2)}/month at 15% interest
                              </div>
                            </Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    <Separator />

                    <div>
                      <Label htmlFor="cardNumber">Card Number *</Label>
                      <Input
                        id="cardNumber"
                        value={paymentDetails.cardNumber}
                        onChange={(e) =>
                          setPaymentDetails({ ...paymentDetails, cardNumber: e.target.value })
                        }
                        placeholder="1234 5678 9012 3456"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="cardName">Name on Card *</Label>
                      <Input
                        id="cardName"
                        value={paymentDetails.cardName}
                        onChange={(e) =>
                          setPaymentDetails({ ...paymentDetails, cardName: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="expiryDate">Expiry Date *</Label>
                        <Input
                          id="expiryDate"
                          placeholder="MM/YY"
                          value={paymentDetails.expiryDate}
                          onChange={(e) =>
                            setPaymentDetails({ ...paymentDetails, expiryDate: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV *</Label>
                        <Input
                          id="cvv"
                          type="password"
                          maxLength={4}
                          value={paymentDetails.cvv}
                          onChange={(e) =>
                            setPaymentDetails({ ...paymentDetails, cvv: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="flex justify-between gap-3 pt-4">
                      <Button variant="outline" onClick={handleBack}>
                        Back
                      </Button>
                      <Button onClick={handleNext} size="lg">
                        Review Order
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {items.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-16 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.brand}</p>
                          {item.quantity > 1 && (
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          )}
                        </div>
                      </div>
                      {idx < items.length - 1 && <Separator className="mt-3" />}
                    </div>
                  ))}

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax (8%)</span>
                      <span className="font-medium">${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium text-green-600">FREE</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="bg-primary/10 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Payment Plan</p>
                    {paymentPlan === "one-time" ? (
                      <>
                        <p className="text-2xl font-bold">${total.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">One-time payment</p>
                      </>
                    ) : (
                      <>
                        <p className="text-2xl font-bold">${getMonthlyPayment()}/mo</p>
                        <p className="text-xs text-muted-foreground">{getPlanLabel()}</p>
                      </>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground text-center">
                    Your payment info is secure and encrypted
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          /* Order Review Summary */
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="rounded-full bg-green-100 p-3">
                    <CheckCircle2 className="h-12 w-12 text-green-600" />
                  </div>
                </div>
                <CardTitle className="text-2xl">Review Your Order</CardTitle>
                <p className="text-muted-foreground">
                  Please verify all information before confirming your purchase
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Product Details */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Package className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Order Items</h3>
                  </div>
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-4">
                    {items.map((item, idx) => (
                      <div key={idx}>
                        <div className="flex gap-4">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-20 w-20 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <p className="font-bold">{item.name}</p>
                            <p className="text-sm text-muted-foreground">{item.brand}</p>
                            {item.quantity > 1 && (
                              <p className="text-sm text-muted-foreground">
                                Quantity: {item.quantity}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-bold">${calculateItemPrice(item).toFixed(2)}</p>
                          </div>
                        </div>
                        {idx < items.length - 1 && <Separator className="mt-4" />}
                      </div>
                    ))}
                    <Separator />
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tax</span>
                        <span>${tax.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span className="text-green-600">FREE</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shipping Info */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Truck className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Shipping Information</h3>
                  </div>
                  <div className="bg-secondary/50 rounded-lg p-4 text-sm space-y-1">
                    <p className="font-medium">{personalDetails.fullName}</p>
                    <p>{personalDetails.email}</p>
                    <p>{personalDetails.phone}</p>
                    <Separator className="my-2" />
                    <p>{shippingDetails.address}</p>
                    <p>
                      {shippingDetails.city}, {shippingDetails.state} {shippingDetails.zipCode}
                    </p>
                    <p>{shippingDetails.country}</p>
                  </div>
                </div>

                {/* Payment Info */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Payment Information</h3>
                  </div>
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <div className="text-sm space-y-1">
                      <p>
                        <span className="text-muted-foreground">Card: </span>
                        {paymentDetails.cardNumber}
                      </p>
                      <p>
                        <span className="text-muted-foreground">Name: </span>
                        {paymentDetails.cardName}
                      </p>
                    </div>
                    <Separator />
                    <div className="bg-primary/10 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">Payment Plan</p>
                      {paymentPlan === "one-time" ? (
                        <>
                          <p className="text-xl font-bold">${total.toFixed(2)}</p>
                          <p className="text-xs">One-time payment</p>
                        </>
                      ) : (
                        <>
                          <p className="text-xl font-bold">${getMonthlyPayment()}/month</p>
                          <p className="text-xs">{getPlanLabel()}</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setShowSummary(false);
                      setCurrentStep(1);
                    }}
                  >
                    Edit Details
                  </Button>
                  <Button className="flex-1" size="lg" onClick={handleConfirmPurchase}>
                    Confirm Purchase
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  By confirming, you agree to our Terms of Service and Privacy Policy
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Purchase;
