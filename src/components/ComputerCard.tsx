import { Computer } from "@/types/computer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Cpu, HardDrive, Monitor, MemoryStick, Star, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ComputerCardProps {
  computer: Computer;
  isSelected: boolean;
  onSelect: () => void;
  onBuyNow: () => void;
}

export const ComputerCard = ({ computer, isSelected, onSelect, onBuyNow }: ComputerCardProps) => {
  const navigate = useNavigate();
  const finalPrice = computer.discount
    ? computer.price - (computer.price * computer.discount / 100)
    : computer.price;

  const handleViewDetails = () => {
    navigate(`/product/${computer.id}`);
  };

  return (
    <div className={`bg-card rounded-xl shadow-sm border transition-all hover:shadow-md ${
      isSelected ? 'ring-2 ring-primary' : ''
    }`}>
      <div className="relative cursor-pointer" onClick={handleViewDetails}>
        <img
          src={computer.image}
          alt={computer.name}
          className="w-full h-48 object-cover rounded-t-xl"
        />
        {computer.discount && (
          <Badge className="absolute top-3 right-3 bg-warning text-warning-foreground">
            {computer.discount}% OFF
          </Badge>
        )}
        {computer.bestSeller && (
          <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
            Best Seller
          </Badge>
        )}
        <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors rounded-t-xl flex items-center justify-center opacity-0 hover:opacity-100">
          <Eye className="h-8 w-8 text-white" />
        </div>
      </div>

      <div className="p-5">
        <div className="mb-3">
          <p className="text-sm text-muted-foreground">{computer.brand}</p>
          <h3
            className="text-lg font-semibold cursor-pointer hover:text-primary transition-colors"
            onClick={handleViewDetails}
          >
            {computer.name}
          </h3>
          {/* Rating */}
          <div className="flex items-center gap-2 mt-1">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(computer.rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {computer.rating} ({computer.reviewCount})
            </span>
          </div>
        </div>
        
        <div className="space-y-2 mb-4 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Cpu className="h-4 w-4" />
            <span>{computer.specs.processor}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MemoryStick className="h-4 w-4" />
            <span>{computer.specs.ram}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <HardDrive className="h-4 w-4" />
            <span>{computer.specs.storage}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Monitor className="h-4 w-4" />
            <span>{computer.specs.display}</span>
          </div>
        </div>
        
        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-2xl font-bold">${finalPrice}</span>
          {computer.discount && (
            <span className="text-sm text-muted-foreground line-through">${computer.price}</span>
          )}
        </div>
        
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleViewDetails}
          >
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </Button>
          <div className="flex gap-2">
            <Button
              variant={isSelected ? "secondary" : "outline"}
              className="flex-1"
              onClick={onSelect}
            >
              {isSelected ? 'Selected' : 'Compare'}
            </Button>
            <Button
              className="flex-1"
              onClick={onBuyNow}
            >
              Buy Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
