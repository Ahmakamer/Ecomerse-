import useSWR from "swr";
import type { Listing } from "db/schema";
import { SearchFilters } from "@/components/search/SearchFilters";

export function useListings(filters?: SearchFilters) {
  const queryParams = new URLSearchParams();
  
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.set(key, String(value));
      }
    });
  }

  const queryString = queryParams.toString();
  const url = `/api/listings${queryString ? `?${queryString}` : ''}`;

  const { data, error, mutate } = useSWR<Listing[]>(url, {
    onError: (err) => {
      console.error('Error fetching listings:', err);
    },
    revalidateOnFocus: false,
    dedupingInterval: 5000
  });

  return {
    listings: data || [],
    isLoading: !error && !data,
    error,
    mutate,
  };
}

export function useListing(id: string) {
  const { data, error, mutate } = useSWR<Listing>(
    id ? `/api/listings/${id}` : null,
    {
      onError: (err) => {
        console.error('Error fetching listing:', err);
      },
      revalidateOnFocus: false,
      dedupingInterval: 5000
    }
  );

  return {
    listing: data,
    isLoading: !error && !data,
    error,
    mutate,
  };
}
