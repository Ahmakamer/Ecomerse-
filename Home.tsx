import { useListings } from "@/hooks/use-listings";
import ListingGrid from "@/components/listings/ListingGrid";
import CategoryNav from "@/components/categories/CategoryNav";
import SearchFilters, { SearchFilters as Filters } from "@/components/search/SearchFilters";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function Home() {
  const [filters, setFilters] = useState<Filters>({
    query: "",
  });
  
  const { listings, isLoading, error } = useListings(filters);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <CategoryNav />
        <SearchFilters onSearch={setFilters} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-[400px]" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <CategoryNav />
        <SearchFilters onSearch={setFilters} />
        <div className="text-center py-8">
          <p className="text-destructive">Error loading listings. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <CategoryNav />
      <SearchFilters onSearch={setFilters} />
      <ListingGrid listings={listings || []} />
    </div>
  );
}
