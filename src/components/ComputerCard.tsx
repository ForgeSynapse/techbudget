import { Computer } from "@/types/computer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Cpu, HardDrive, Monitor, MemoryStick } from "lucide-react";

interface ComputerCardProps {
  computer: Computer;
  isSelected: boolean;
  onSelect: () => void;
  onBuyNow: () => void;
}

export const ComputerCard = ({ computer, isSelected, onSelect, onBuyNow }: ComputerCardProps) => {
  const finalPrice = computer.discount 
    ? computer.price - (computer.price * computer.discount / 100)
    : computer.price;

  return (
    <div className={`bg-card rounded-xl shadow-sm border transition-all hover:shadow-md ${
      isSelected ? 'ring-2 ring-primary' : ''
    }`}>
      <div className="relative">
        <img 
          src={computer.image} 
          alt={computer.name}
          className="w-full h-48 object-cover rounded-t-xl"
        />
        {computer.discount && (
          <Badge className="absolute top-3 right-3 bg-accent text-accent-foreground">
            {computer.discount}% OFF
          </Badge>
        )}
      </div>
      
      <div className="p-5">
        <div className="mb-3">
          <p className="text-sm text-muted-foreground">{computer.brand}</p>
          <h3 className="text-lg font-semibold">{computer.name}</h3>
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
        
        <div className="flex gap-2">
          <Button 
            variant={isSelected ? "default" : "outline"}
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
  );
};
