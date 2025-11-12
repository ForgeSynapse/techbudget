import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { mockComputers } from "@/data/mockComputers";
import { Computer } from "@/types/computer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Star,
  ShoppingCart,
  CreditCard,
  Truck,
  CheckCircle2,
  ChevronLeft,
  Shield
} from "lucide-react";
import { toast } from "sonner";
import { BNPLModal } from "@/components/BNPLModal";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [computer, setComputer] = useState<Computer | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [bnplModalOpen, setBnplModalOpen] = useState(false);

  useEffect(() => {
    const found = mockComputers.find((c) => c.id === id);
    if (found) {
      setComputer(found);
      setSelectedImage(found.image);

      // Track recently viewed
      const viewed = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
      const filtered = viewed.filter((v: string) => v !== id);
      filtered.unshift(id);
      localStorage.setItem("recentlyViewed", JSON.stringify(filtered.slice(0, 10)));
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!computer) return;

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingItem = cart.find((item: any) => item.id === computer.id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...computer, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    toast.success(`${computer.name} added to cart!`);
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleBuyNow = () => {
    if (!computer) return;
    navigate("/purchase", { state: { computer } });
  };

  if (!computer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg mb-4">Product not found</p>
          <Button onClick={() => navigate("/")}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const finalPrice = computer.discount
    ? computer.price * (1 - computer.discount / 100)
    : computer.price;

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-4">
        <Button variant="ghost" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-lg overflow-hidden border">
              <img
                src={selectedImage}
                alt={computer.name}
                className="w-full h-full object-cover"
              />
            </div>
            {computer.images && computer.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {computer.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      selectedImage === img ? "border-primary" : "border-transparent"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${computer.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              {computer.bestSeller && (
                <Badge variant="secondary" className="mb-2">
                  Best Seller
                </Badge>
              )}
              <h1 className="text-3xl font-bold mb-2">{computer.name}</h1>
              <p className="text-muted-foreground">{computer.brand}</p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(computer.rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold">{computer.rating}</span>
              <span className="text-muted-foreground">
                ({computer.reviewCount} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold">${finalPrice.toFixed(2)}</span>
              {computer.discount && (
                <>
                  <span className="text-xl text-muted-foreground line-through">
                    ${computer.price.toFixed(2)}
                  </span>
                  <Badge variant="destructive">{computer.discount}% OFF</Badge>
                </>
              )}
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              {computer.stock > 0 ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <span className="text-green-500 font-medium">
                    In Stock ({computer.stock} available)
                  </span>
                </>
              ) : (
                <span className="text-red-500 font-medium">Out of Stock</span>
              )}
            </div>

            {/* Shipping Info */}
            {computer.shippingDays && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Truck className="h-5 w-5" />
                <span>Ships in {computer.shippingDays} business days</span>
              </div>
            )}

            {/* Trust Badges */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Shield className="h-4 w-4" />
                <span>Secure Checkout</span>
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4" />
                <span>30-Day Returns</span>
              </div>
            </div>

            <Separator />

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                className="w-full"
                size="lg"
                onClick={handleAddToCart}
                disabled={computer.stock === 0}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Add to Cart
              </Button>
              <Button
                className="w-full"
                size="lg"
                variant="secondary"
                onClick={handleBuyNow}
                disabled={computer.stock === 0}
              >
                <CreditCard className="h-5 w-5 mr-2" />
                Buy Now
              </Button>
              <Button
                className="w-full"
                size="lg"
                variant="outline"
                onClick={() => setBnplModalOpen(true)}
                disabled={computer.stock === 0}
              >
                Pay in Installments
              </Button>
            </div>

            {/* Description */}
            {computer.description && (
              <div className="pt-4">
                <p className="text-muted-foreground">{computer.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Features */}
        {computer.features && computer.features.length > 0 && (
          <Card className="mb-8">
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold mb-4">Key Features</h2>
              <ul className="grid md:grid-cols-2 gap-3">
                {computer.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Specifications */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bold mb-4">Technical Specifications</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-medium">Processor:</span>
                  <span className="text-muted-foreground">{computer.specs.processor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">RAM:</span>
                  <span className="text-muted-foreground">{computer.specs.ram}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Storage:</span>
                  <span className="text-muted-foreground">{computer.specs.storage}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Display:</span>
                  <span className="text-muted-foreground">{computer.specs.display}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-medium">Graphics:</span>
                  <span className="text-muted-foreground">{computer.specs.graphics}</span>
                </div>
                {computer.specs.weight && (
                  <div className="flex justify-between">
                    <span className="font-medium">Weight:</span>
                    <span className="text-muted-foreground">{computer.specs.weight}</span>
                  </div>
                )}
                {computer.specs.battery && (
                  <div className="flex justify-between">
                    <span className="font-medium">Battery:</span>
                    <span className="text-muted-foreground">{computer.specs.battery}</span>
                  </div>
                )}
                {computer.specs.ports && (
                  <div className="flex justify-between">
                    <span className="font-medium">Ports:</span>
                    <span className="text-muted-foreground text-right">{computer.specs.ports}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reviews */}
        {computer.reviews && computer.reviews.length > 0 && (
          <Card>
            <CardContent className="pt-6">
              <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
              <div className="space-y-6">
                {computer.reviews.map((review) => (
                  <div key={review.id} className="border-b last:border-0 pb-6 last:pb-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{review.userName}</span>
                          {review.verified && (
                            <Badge variant="secondary" className="text-xs">
                              Verified Purchase
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-muted-foreground">{review.comment}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <BNPLModal
        computer={computer}
        isOpen={bnplModalOpen}
        onClose={() => setBnplModalOpen(false)}
      />
    </div>
  );
};

export default ProductDetail;
