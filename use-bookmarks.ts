import useSWR, { mutate } from "swr";
import { useToast } from "@/hooks/use-toast";
import type { Listing } from "db/schema";

export function useBookmarks() {
  const { data: bookmarkedListings, error } = useSWR<(Listing & { bookmarkId: number })[]>("/api/bookmarks");
  const { toast } = useToast();

  const toggleBookmark = async (listingId: number) => {
    const isBookmarked = bookmarkedListings?.some(l => l.id === listingId);

    try {
      if (isBookmarked) {
        const bookmark = bookmarkedListings?.find(l => l.id === listingId);
        await fetch(`/api/bookmarks/${listingId}`, {
          method: "DELETE",
        });
      } else {
        await fetch("/api/bookmarks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ listingId }),
        });
      }

      // Revalidate bookmarks
      mutate("/api/bookmarks");
      
      toast({
        title: isBookmarked ? "Removed from bookmarks" : "Added to bookmarks",
        description: isBookmarked ? "The listing has been removed from your bookmarks" : "The listing has been added to your bookmarks",
      });
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      toast({
        title: "Error",
        description: "Failed to update bookmark",
        variant: "destructive",
      });
    }
  };

  return {
    bookmarkedListings,
    isLoading: !error && !bookmarkedListings,
    error,
    toggleBookmark,
    isBookmarked: (listingId: number) => bookmarkedListings?.some(l => l.id === listingId),
  };
}
