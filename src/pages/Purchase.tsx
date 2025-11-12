import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, CheckCircle2, CreditCard, Package, Truck } from "lucide-react";
import { Computer } from "@/types/computer";
import { toast } from "sonner";

const Purchase = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const computer = location.state?.computer as Computer;

  const [showSummary, setShowSummary] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<"one-time" | "6" | "12" | "24">("12");
  
  const [personalDetails, setPersonalDetails] = useState({
    fullName: "John Anderson",
    email: "john.anderson@email.com",
    phone: "+1 (555) 123-4567",
  });

  const [shippingDetails, setShippingDetails] = useState({
    address: "123 College Avenue",
    city: "Boston",
    state: "MA",
    zipCode: "02115",
    country: "United States",
  });

  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: "4532 1234 5678 9010",
    cardName: "JOHN ANDERSON",
    expiryDate: "12/26",
    cvv: "123",
  });

  if (!computer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg mb-4">No product selected</p>
          <Button onClick={() => navigate("/")}>Return to Home</Button>
        </div>
      </div>
    );
  }

  const finalPrice = computer.discount
    ? computer.price - (computer.price * computer.discount / 100)
    : computer.price;

  const tax = (finalPrice * 0.08).toFixed(2);
  const shipping = 0;
  const total = (finalPrice + parseFloat(tax) + shipping).toFixed(2);
  
  // Calculate monthly payment based on selected plan
  const getMonthlyPayment = () => {
    if (paymentPlan === "one-time") return null;
    const months = parseInt(paymentPlan);
    return (parseFloat(total) / months).toFixed(2);
  };

  const getPlanLabel = () => {
    if (paymentPlan === "one-time") return "One-time payment";
    return `${paymentPlan} monthly payments at 0% APR`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSummary(true);
    toast.success("Order details confirmed!");
  };

  const handleConfirmPurchase = () => {
    toast.success("Order placed successfully!");
    setTimeout(() => {
      navigate("/");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Shopping
        </Button>

        <h1 className="text-3xl font-bold mb-8">Complete Your Purchase</h1>

        {!showSummary ? (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                {/* Personal Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold">1</span>
                      </div>
                      Personal Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="fullName">Full Name</Label>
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
                        <Label htmlFor="email">Email Address</Label>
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
                        <Label htmlFor="phone">Phone Number</Label>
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
                  </CardContent>
                </Card>

                {/* Shipping Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold">2</span>
                      </div>
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="address">Street Address</Label>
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
                        <Label htmlFor="city">City</Label>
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
                        <Label htmlFor="state">State</Label>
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
                        <Label htmlFor="zipCode">ZIP Code</Label>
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
                        <Label htmlFor="country">Country</Label>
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
                  </CardContent>
                </Card>

                {/* Payment Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold">3</span>
                      </div>
                      Payment Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Payment Plan Selection */}
                    <div>
                      <Label className="mb-3 block">Select Payment Plan</Label>
                      <RadioGroup value={paymentPlan} onValueChange={(value: any) => setPaymentPlan(value)}>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-secondary/50 transition-colors">
                            <RadioGroupItem value="one-time" id="one-time" />
                            <Label htmlFor="one-time" className="flex-1 cursor-pointer">
                              <div className="font-semibold">Pay in Full</div>
                              <div className="text-sm text-muted-foreground">One-time payment of ${total}</div>
                            </Label>
                          </div>
                          
                          <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-secondary/50 transition-colors">
                            <RadioGroupItem value="6" id="6-months" />
                            <Label htmlFor="6-months" className="flex-1 cursor-pointer">
                              <div className="font-semibold">6 Monthly Payments</div>
                              <div className="text-sm text-muted-foreground">${(parseFloat(total) / 6).toFixed(2)}/month at 0% APR</div>
                            </Label>
                          </div>
                          
                          <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-secondary/50 transition-colors bg-primary/5">
                            <RadioGroupItem value="12" id="12-months" />
                            <Label htmlFor="12-months" className="flex-1 cursor-pointer">
                              <div className="font-semibold">12 Monthly Payments</div>
                              <div className="text-sm text-muted-foreground">${(parseFloat(total) / 12).toFixed(2)}/month at 0% APR</div>
                              <div className="text-xs text-primary font-medium mt-1">Most Popular</div>
                            </Label>
                          </div>
                          
                          <div className="flex items-center space-x-3 rounded-lg border border-border p-4 hover:bg-secondary/50 transition-colors">
                            <RadioGroupItem value="24" id="24-months" />
                            <Label htmlFor="24-months" className="flex-1 cursor-pointer">
                              <div className="font-semibold">24 Monthly Payments</div>
                              <div className="text-sm text-muted-foreground">${(parseFloat(total) / 24).toFixed(2)}/month at 0% APR</div>
                            </Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>

                    <Separator />
                    
                    <div>
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input
                        id="cardNumber"
                        value={paymentDetails.cardNumber}
                        onChange={(e) =>
                          setPaymentDetails({ ...paymentDetails, cardNumber: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="cardName">Name on Card</Label>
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
                        <Label htmlFor="expiryDate">Expiry Date</Label>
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
                        <Label htmlFor="cvv">CVV</Label>
                        <Input
                          id="cvv"
                          type="password"
                          maxLength={3}
                          value={paymentDetails.cvv}
                          onChange={(e) =>
                            setPaymentDetails({ ...paymentDetails, cvv: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Order Summary Sidebar */}
              <div className="lg:col-span-1">
                <Card className="sticky top-8">
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-4">
                      <img
                        src={computer.image}
                        alt={computer.name}
                        className="h-20 w-20 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{computer.name}</p>
                        <p className="text-xs text-muted-foreground">{computer.brand}</p>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-medium">${finalPrice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tax (8%)</span>
                        <span className="font-medium">${tax}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping</span>
                        <span className="font-medium text-success">FREE</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>${total}</span>
                      </div>
                    </div>

                    <div className="bg-primary/10 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">Payment Plan</p>
                      {paymentPlan === "one-time" ? (
                        <>
                          <p className="text-2xl font-bold">${total}</p>
                          <p className="text-xs text-muted-foreground">One-time payment</p>
                        </>
                      ) : (
                        <>
                          <p className="text-2xl font-bold">${getMonthlyPayment()}/mo</p>
                          <p className="text-xs text-muted-foreground">{getPlanLabel()}</p>
                        </>
                      )}
                    </div>

                    <Button type="submit" className="w-full" size="lg">
                      Review Order
                    </Button>

                    <p className="text-xs text-muted-foreground text-center">
                      Your payment info is secure and encrypted
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        ) : (
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="rounded-full bg-success/10 p-3">
                    <CheckCircle2 className="h-12 w-12 text-success" />
                  </div>
                </div>
                <CardTitle className="text-2xl">Review Your Order Details</CardTitle>
                <p className="text-muted-foreground">
                  Please verify all information before confirming your purchase
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Product Details */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Package className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Product Details</h3>
                  </div>
                  <div className="bg-secondary/50 rounded-lg p-4">
                    <div className="flex gap-4 mb-4">
                      <img
                        src={computer.image}
                        alt={computer.name}
                        className="h-24 w-24 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-bold text-lg">{computer.name}</p>
                        <p className="text-sm text-muted-foreground mb-2">{computer.brand}</p>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">Processor: </span>
                            <span className="font-medium">{computer.specs.processor}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">RAM: </span>
                            <span className="font-medium">{computer.specs.ram}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Storage: </span>
                            <span className="font-medium">{computer.specs.storage}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Graphics: </span>
                            <span className="font-medium">{computer.specs.graphics}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Separator className="my-3" />
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Price:</span>
                        <span className="font-bold">${finalPrice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tax:</span>
                        <span className="font-bold">${tax}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping:</span>
                        <span className="font-bold text-success">FREE</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total:</span>
                        <span className="font-bold text-lg">${total}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shipping Details */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Truck className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Shipping Information</h3>
                  </div>
                  <div className="bg-secondary/50 rounded-lg p-4 grid gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Name: </span>
                      <span className="font-medium">{personalDetails.fullName}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Email: </span>
                      <span className="font-medium">{personalDetails.email}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Phone: </span>
                      <span className="font-medium">{personalDetails.phone}</span>
                    </div>
                    <Separator className="my-2" />
                    <div>
                      <span className="text-muted-foreground">Address: </span>
                      <span className="font-medium">{shippingDetails.address}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">City: </span>
                      <span className="font-medium">{shippingDetails.city}, {shippingDetails.state} {shippingDetails.zipCode}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Country: </span>
                      <span className="font-medium">{shippingDetails.country}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Details */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Payment Information</h3>
                  </div>
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <div className="grid gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Card Number: </span>
                        <span className="font-medium">{paymentDetails.cardNumber}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Cardholder Name: </span>
                        <span className="font-medium">{paymentDetails.cardName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Expiry Date: </span>
                        <span className="font-medium">{paymentDetails.expiryDate}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">CVV: </span>
                        <span className="font-medium">•••</span>
                      </div>
                    </div>
                    <Separator />
                    <div className="bg-primary/10 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">Payment Plan</p>
                      {paymentPlan === "one-time" ? (
                        <>
                          <p className="text-xl font-bold">${total}</p>
                          <p className="text-xs text-muted-foreground">One-time payment</p>
                        </>
                      ) : (
                        <>
                          <p className="text-xl font-bold">${getMonthlyPayment()} per month</p>
                          <p className="text-xs text-muted-foreground">{getPlanLabel()}</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowSummary(false)}
                  >
                    Edit Details
                  </Button>
                  <Button
                    className="flex-1"
                    size="lg"
                    onClick={handleConfirmPurchase}
                  >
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
