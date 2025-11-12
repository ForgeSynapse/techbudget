import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SearchFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  priceRange: string;
  onPriceChange: (value: string) => void;
  processor: string;
  onProcessorChange: (value: string) => void;
  brand: string;
  onBrandChange: (value: string) => void;
  ram: string;
  onRamChange: (value: string) => void;
  storage: string;
  onStorageChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  onClearFilters?: () => void;
}

export const SearchFilter = ({
  searchTerm,
  onSearchChange,
  priceRange,
  onPriceChange,
  processor,
  onProcessorChange,
  brand,
  onBrandChange,
  ram,
  onRamChange,
  storage,
  onStorageChange,
  sortBy,
  onSortChange,
  onClearFilters,
}: SearchFilterProps) => {
  // Count active filters
  const activeFiltersCount =
    (searchTerm ? 1 : 0) +
    (priceRange !== "all" ? 1 : 0) +
    (processor !== "all" ? 1 : 0) +
    (brand !== "all" ? 1 : 0) +
    (ram !== "all" ? 1 : 0) +
    (storage !== "all" ? 1 : 0);

  const getFilterLabel = (type: string, value: string) => {
    if (value === "all") return null;

    const labels: Record<string, string> = {
      "0-500": "Under $500",
      "500-750": "$500-$750",
      "750-1000": "$750-$1000",
      "1000+": "$1000+",
      "intel-i3": "Intel i3",
      "intel-i5": "Intel i5",
      "intel-i7": "Intel i7",
      "amd-ryzen": "AMD Ryzen",
      "apple-m": "Apple Silicon",
      "8gb": "8GB RAM",
      "12gb": "12GB RAM",
      "16gb": "16GB+ RAM",
      "256gb": "256GB Storage",
      "512gb": "512GB Storage",
      "1tb": "1TB+ Storage",
    };

    return labels[value] || value;
  };

  return (
    <div className="bg-card rounded-xl shadow-sm border p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Search & Filter</h2>
          {activeFiltersCount > 0 && (
            <Badge variant="secondary">{activeFiltersCount} active</Badge>
          )}
        </div>
        {activeFiltersCount > 0 && onClearFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters}>
            Clear All
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by brand or model..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger>
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="relevance">Best Match</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="reviews">Most Reviews</SelectItem>
          </SelectContent>
        </Select>

        <Select value={brand} onValueChange={onBrandChange}>
          <SelectTrigger>
            <SelectValue placeholder="Brand" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            <SelectItem value="Apple">Apple</SelectItem>
            <SelectItem value="Dell">Dell</SelectItem>
            <SelectItem value="HP">HP</SelectItem>
            <SelectItem value="Lenovo">Lenovo</SelectItem>
            <SelectItem value="ASUS">ASUS</SelectItem>
            <SelectItem value="Acer">Acer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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

        <Select value={ram} onValueChange={onRamChange}>
          <SelectTrigger>
            <SelectValue placeholder="RAM" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All RAM</SelectItem>
            <SelectItem value="8gb">8GB</SelectItem>
            <SelectItem value="12gb">12GB</SelectItem>
            <SelectItem value="16gb">16GB+</SelectItem>
          </SelectContent>
        </Select>

        <Select value={storage} onValueChange={onStorageChange}>
          <SelectTrigger>
            <SelectValue placeholder="Storage" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Storage</SelectItem>
            <SelectItem value="256gb">256GB</SelectItem>
            <SelectItem value="512gb">512GB</SelectItem>
            <SelectItem value="1tb">1TB+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Active Filters */}
      {activeFiltersCount > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {searchTerm && (
            <Badge variant="secondary" className="gap-1">
              Search: {searchTerm}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => onSearchChange("")}
              />
            </Badge>
          )}
          {priceRange !== "all" && (
            <Badge variant="secondary" className="gap-1">
              {getFilterLabel("price", priceRange)}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => onPriceChange("all")}
              />
            </Badge>
          )}
          {processor !== "all" && (
            <Badge variant="secondary" className="gap-1">
              {getFilterLabel("processor", processor)}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => onProcessorChange("all")}
              />
            </Badge>
          )}
          {brand !== "all" && (
            <Badge variant="secondary" className="gap-1">
              {brand}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => onBrandChange("all")}
              />
            </Badge>
          )}
          {ram !== "all" && (
            <Badge variant="secondary" className="gap-1">
              {getFilterLabel("ram", ram)}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => onRamChange("all")}
              />
            </Badge>
          )}
          {storage !== "all" && (
            <Badge variant="secondary" className="gap-1">
              {getFilterLabel("storage", storage)}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => onStorageChange("all")}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};
