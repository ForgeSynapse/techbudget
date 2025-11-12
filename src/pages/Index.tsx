import { useState, useRef } from "react";
import { Hero } from "@/components/Hero";
import { SearchFilter } from "@/components/SearchFilter";
import { ComputerCard } from "@/components/ComputerCard";
import { ComparisonView } from "@/components/ComparisonView";
import { BNPLModal } from "@/components/BNPLModal";
import { mockComputers } from "@/data/mockComputers";
import { Computer } from "@/types/computer";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [priceRange, setPriceRange] = useState("all");
  const [processor, setProcessor] = useState("all");
  const [selectedComputers, setSelectedComputers] = useState<Computer[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [bnplComputer, setBnplComputer] = useState<Computer | null>(null);
  
  const searchRef = useRef<HTMLDivElement>(null);

  const handleScrollToSearch = () => {
    searchRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredComputers = mockComputers.filter((computer) => {
    const matchesSearch = computer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         computer.brand.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesPrice = true;
    if (priceRange !== "all") {
      const price = computer.price;
      if (priceRange === "0-500") matchesPrice = price < 500;
      else if (priceRange === "500-750") matchesPrice = price >= 500 && price < 750;
      else if (priceRange === "750-1000") matchesPrice = price >= 750 && price < 1000;
      else if (priceRange === "1000+") matchesPrice = price >= 1000;
    }
    
    let matchesProcessor = true;
    if (processor !== "all") {
      const proc = computer.specs.processor.toLowerCase();
      if (processor === "intel-i3") matchesProcessor = proc.includes("i3");
      else if (processor === "intel-i5") matchesProcessor = proc.includes("i5");
      else if (processor === "intel-i7") matchesProcessor = proc.includes("i7");
      else if (processor === "amd-ryzen") matchesProcessor = proc.includes("ryzen");
      else if (processor === "apple-m") matchesProcessor = proc.includes("m1") || proc.includes("m2");
    }
    
    return matchesSearch && matchesPrice && matchesProcessor;
  });

  const toggleSelection = (computer: Computer) => {
    if (selectedComputers.find(c => c.id === computer.id)) {
      setSelectedComputers(selectedComputers.filter(c => c.id !== computer.id));
    } else {
      if (selectedComputers.length >= 3) {
        toast.error("You can compare up to 3 computers at a time");
        return;
      }
      setSelectedComputers([...selectedComputers, computer]);
      toast.success(`${computer.name} added to comparison`);
    }
  };

  const handleBuyNow = (computer: Computer) => {
    setBnplComputer(computer);
  };

  return (
    <div className="min-h-screen">
      <Hero onSearchClick={handleScrollToSearch} />
      
      <div ref={searchRef} className="container mx-auto px-4 py-12">
        <SearchFilter
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          priceRange={priceRange}
          onPriceChange={setPriceRange}
          processor={processor}
          onProcessorChange={setProcessor}
        />

        {selectedComputers.length > 0 && (
          <div className="mb-6 flex items-center justify-between bg-primary/10 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                {selectedComputers.length} computer{selectedComputers.length > 1 ? 's' : ''} selected
              </span>
            </div>
            <Button onClick={() => setShowComparison(true)} className="gap-2">
              Compare Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Available Computers</h2>
          <p className="text-muted-foreground">
            {filteredComputers.length} computer{filteredComputers.length !== 1 ? 's' : ''} found
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredComputers.map((computer) => (
            <ComputerCard
              key={computer.id}
              computer={computer}
              isSelected={!!selectedComputers.find(c => c.id === computer.id)}
              onSelect={() => toggleSelection(computer)}
              onBuyNow={() => handleBuyNow(computer)}
            />
          ))}
        </div>

        {filteredComputers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">
              No computers match your filters. Try adjusting your search criteria.
            </p>
          </div>
        )}
      </div>

      {showComparison && (
        <ComparisonView
          computers={selectedComputers}
          onRemove={(id) => setSelectedComputers(selectedComputers.filter(c => c.id !== id))}
          onClose={() => setShowComparison(false)}
          onBuyNow={handleBuyNow}
        />
      )}

      <BNPLModal
        computer={bnplComputer}
        isOpen={!!bnplComputer}
        onClose={() => setBnplComputer(null)}
      />
    </div>
  );
};

export default Index;
