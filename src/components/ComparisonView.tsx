import { Computer } from "@/types/computer";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ComparisonViewProps {
  computers: Computer[];
  onRemove: (id: string) => void;
  onClose: () => void;
  onBuyNow: (computer: Computer) => void;
}

export const ComparisonView = ({ computers, onRemove, onClose, onBuyNow }: ComparisonViewProps) => {
  if (computers.length === 0) return null;

  const specs = [
    { key: "processor", label: "Processor" },
    { key: "ram", label: "RAM" },
    { key: "storage", label: "Storage" },
    { key: "display", label: "Display" },
    { key: "graphics", label: "Graphics" }
  ];

  return (
    <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 overflow-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Compare Computers</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {computers.map((computer) => {
            const finalPrice = computer.discount 
              ? computer.price - (computer.price * computer.discount / 100)
              : computer.price;

            return (
              <div key={computer.id} className="bg-card rounded-xl shadow-sm border">
                <div className="relative">
                  <img 
                    src={computer.image} 
                    alt={computer.name}
                    className="w-full h-40 object-cover rounded-t-xl"
                  />
                  {computer.discount && (
                    <Badge className="absolute top-3 right-3 bg-warning text-warning-foreground">
                      {computer.discount}% OFF
                    </Badge>
                  )}
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-3 left-3"
                    onClick={() => onRemove(computer.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="p-5">
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground">{computer.brand}</p>
                    <h3 className="text-lg font-semibold">{computer.name}</h3>
                  </div>

                  <div className="space-y-3 mb-4">
                    {specs.map((spec) => (
                      <div key={spec.key} className="border-t pt-2">
                        <p className="text-xs text-muted-foreground mb-1">{spec.label}</p>
                        <p className="text-sm font-medium">
                          {computer.specs[spec.key as keyof typeof computer.specs]}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-baseline gap-2 mb-4 pt-3 border-t">
                    <span className="text-2xl font-bold">${finalPrice}</span>
                    {computer.discount && (
                      <span className="text-sm text-muted-foreground line-through">
                        ${computer.price}
                      </span>
                    )}
                  </div>

                  <Button 
                    className="w-full"
                    onClick={() => onBuyNow(computer)}
                  >
                    Buy Now
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
