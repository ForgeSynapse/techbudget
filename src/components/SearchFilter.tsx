import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SearchFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  priceRange: string;
  onPriceChange: (value: string) => void;
  processor: string;
  onProcessorChange: (value: string) => void;
}

export const SearchFilter = ({
  searchTerm,
  onSearchChange,
  priceRange,
  onPriceChange,
  processor,
  onProcessorChange,
}: SearchFilterProps) => {
  return (
    <div className="bg-card rounded-xl shadow-sm border p-6 mb-8">
      <div className="flex items-center gap-2 mb-4">
        <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Search & Filter</h2>
      </div>
      
      <div className="grid gap-4 md:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by brand or model..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <Select value={priceRange} onValueChange={onPriceChange}>
          <SelectTrigger>
            <SelectValue placeholder="Price Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Prices</SelectItem>
            <SelectItem value="0-500">Under $500</SelectItem>
            <SelectItem value="500-750">$500 - $750</SelectItem>
            <SelectItem value="750-1000">$750 - $1,000</SelectItem>
            <SelectItem value="1000+">$1,000+</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={processor} onValueChange={onProcessorChange}>
          <SelectTrigger>
            <SelectValue placeholder="Processor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Processors</SelectItem>
            <SelectItem value="intel-i3">Intel i3</SelectItem>
            <SelectItem value="intel-i5">Intel i5</SelectItem>
            <SelectItem value="intel-i7">Intel i7</SelectItem>
            <SelectItem value="amd-ryzen">AMD Ryzen</SelectItem>
            <SelectItem value="apple-m">Apple Silicon</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
