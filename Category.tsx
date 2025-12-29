import { useListings } from "@/hooks/use-listings";
import ListingGrid from "@/components/listings/ListingGrid";
import CategoryNav from "@/components/categories/CategoryNav";
import SearchFilters from "@/components/search/SearchFilters";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useEffect } from "react";
import type { SearchFilters as Filters } from "@/components/search/SearchFilters";
import { useLocation } from "wouter";

interface CategoryProps {
  params: {
    slug: string;
  };
}

export default function Category({ params }: CategoryProps) {
  const [, setLocation] = useLocation();
  const [filters, setFilters] = useState<Filters>({
    query: "",
    category: params.slug,
  });

  // Update filters when category changes
  useEffect(() => {
    setFilters(prev => ({ ...prev, category: params.slug }));
  }, [params.slug]);
  
  const { listings, isLoading, error } = useListings(filters);

  // Handle invalid category
  useEffect(() => {
    if (error?.message === "Category not found") {
      setLocation("/");
    }
  }, [error, setLocation]);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <CategoryNav />
        <SearchFilters onSearch={setFilters} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-[300px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <CategoryNav />
      <SearchFilters 
        onSearch={(newFilters) => setFilters({ ...newFilters, category: params.slug })}
        initialFilters={filters}
      />
      {listings && listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No listings found in this category</p>
        </div>
      )}
    </div>
  );
}
