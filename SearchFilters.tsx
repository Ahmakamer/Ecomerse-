import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { SlidersHorizontal, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const conditions = ["New", "Like New", "Good", "Fair", "Poor"];

interface SearchFiltersProps {
  onSearch: (filters: SearchFilters) => void;
}

export interface SearchFilters {
  query: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  location?: string;
  category?: string;
}

export default function SearchFilters({ onSearch }: SearchFiltersProps) {
  const { toast } = useToast();
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    minPrice: undefined,
    maxPrice: undefined,
    condition: undefined,
    location: "",
    category: undefined,
  });

  const [priceRange, setPriceRange] = useState([0, 1000000]);

  const handleFilterChange = (newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
  };

  const handleSearch = () => {
    try {
      const searchFilters = {
        query: filters.query,
        minPrice: priceRange[0] || undefined,
        maxPrice: priceRange[1] || undefined,
        condition: filters.condition === 'any' ? undefined : filters.condition,
        location: filters.location || undefined,
        category: filters.category || undefined
      };
      
      // Remove undefined values
      Object.keys(searchFilters).forEach(key => {
        if (searchFilters[key as keyof typeof searchFilters] === undefined) {
          delete searchFilters[key as keyof typeof searchFilters];
        }
      });
      
      onSearch(searchFilters);
      
      toast({
        title: "Success",
        description: "Filters applied successfully",
      });
    } catch (error) {
      console.error('Error applying filters:', error);
      toast({
        title: "Error",
        description: "Failed to apply filters. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
          <Input
            placeholder="Search listings..."
            value={filters.query}
            onChange={(e) => {
              handleFilterChange({ query: e.target.value });
              handleSearch();
            }}
            className="pl-10 w-full h-12 text-base sm:text-lg"
          />
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button 
              variant="outline" 
              className="w-full sm:w-auto h-12 text-base sm:text-lg"
            >
              <SlidersHorizontal className="mr-2 h-5 w-5" />
              Filters
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] p-4 sm:p-6">
            <DialogHeader className="space-y-3">
              <DialogTitle className="text-xl sm:text-2xl">Search Filters</DialogTitle>
              <DialogDescription className="text-base">
                Adjust price range, condition, and location to refine your search.
              </DialogDescription>
            </DialogHeader>
            <div className="py-6 space-y-8">
              <div className="space-y-4">
                <Label className="text-base font-medium">Price Range</Label>
                <div className="px-2"> {/* Added padding for better touch area */}
                  <Slider
                    defaultValue={[0, 1000000]}
                    max={1000000}
                    step={1000}
                    value={priceRange}
                    onValueChange={setPriceRange}
                    className="h-6" // Increased height for better touch area
                  />
                </div>
                <div className="flex justify-between text-sm sm:text-base">
                  <span>ETB {priceRange[0].toLocaleString()}</span>
                  <span>ETB {priceRange[1].toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-medium">Condition</Label>
                <Select
                  value={filters.condition}
                  onValueChange={(value) => {
                    handleFilterChange({ 
                      condition: value === 'any' ? undefined : value 
                    });
                  }}
                >
                  <SelectTrigger className="h-12 text-base">
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any" className="text-base py-3">Any</SelectItem>
                    {conditions.map((condition) => (
                      <SelectItem key={condition} value={condition} className="text-base py-3">
                        {condition}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-medium">Location</Label>
                <Input
                  placeholder="Enter location"
                  value={filters.location}
                  onChange={(e) =>
                    handleFilterChange({ location: e.target.value })
                  }
                  className="h-12 text-base"
                />
              </div>

              <Button 
                onClick={handleSearch} 
                className="w-full h-12 text-base sm:text-lg mt-4"
              >
                Apply Filters
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
