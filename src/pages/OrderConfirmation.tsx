import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Package, Truck, CreditCard, Home, ShoppingBag } from "lucide-react";

const OrderConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderDetails, setOrderDetails] = useState<any>(null);

  useEffect(() => {
    const details = location.state?.orderDetails;
    if (!details) {
      navigate("/");
      return;
    }

    setOrderDetails(details);

    // Clear cart after successful order
    localStorage.setItem("cart", JSON.stringify([]));
    window.dispatchEvent(new Event("cartUpdated"));
  }, [location.state, navigate]);

  if (!orderDetails) {
    return null;
  }

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-xl text-muted-foreground">
            Thank you for your purchase
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          {/* Order Info */}
          <Card>
            <CardHeader>
              <CardTitle>Order Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Order Number</p>
                  <p className="font-semibold text-lg">{orderDetails.orderNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Order Date</p>
                  <p className="font-semibold">
                    {new Date().toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Method</p>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    <p className="font-semibold">
                      {orderDetails.paymentPlan === "one-time"
                        ? "Credit Card (One-time payment)"
                        : `BNPL - ${orderDetails.paymentPlan} months`}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Estimated Delivery</p>
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    <p className="font-semibold">
                      {estimatedDelivery.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Shipping Address */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Shipping Address</p>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-semibold">{orderDetails.shippingDetails.address}</p>
                  <p>
                    {orderDetails.shippingDetails.city}, {orderDetails.shippingDetails.state}{" "}
                    {orderDetails.shippingDetails.zipCode}
                  </p>
                  <p>{orderDetails.shippingDetails.country}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Items Ordered
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {orderDetails.items.map((item: any, index: number) => (
                <div key={index}>
                  <div className="flex gap-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{item.name}</h4>
                      <p className="text-sm text-muted-foreground">{item.brand}</p>
                      {item.quantity > 1 && (
                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${item.finalPrice.toFixed(2)}</p>
                    </div>
                  </div>
                  {index < orderDetails.items.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}

              <Separator />

              {/* Price Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${orderDetails.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>${orderDetails.tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>${orderDetails.total.toFixed(2)}</span>
                </div>
                {orderDetails.paymentPlan !== "one-time" && (
                  <div className="flex justify-between text-sm text-primary">
                    <span>Monthly Payment</span>
                    <span>
                      ${(orderDetails.total / parseInt(orderDetails.paymentPlan)).toFixed(2)}/month
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* What's Next */}
          <Card>
            <CardHeader>
              <CardTitle>What's Next?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">Order Confirmation Email</p>
                  <p className="text-sm text-muted-foreground">
                    We've sent a confirmation email to {orderDetails.personalDetails.email}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Package className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-semibold">Order Processing</p>
                  <p className="text-sm text-muted-foreground">
                    Your order will be processed within 1-2 business days
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Truck className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-semibold">Shipping Updates</p>
                  <p className="text-sm text-muted-foreground">
                    You'll receive tracking information once your order ships
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-4 justify-center pt-6">
            <Button variant="outline" onClick={() => navigate("/")} className="gap-2">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
            <Button onClick={() => navigate("/")} className="gap-2">
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
