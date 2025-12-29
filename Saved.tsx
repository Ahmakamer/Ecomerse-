import { useUser } from "@/hooks/use-user";
import { useBookmarks } from "@/hooks/use-bookmarks";
import { useLocation } from "wouter";
import ListingGrid from "@/components/listings/ListingGrid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Saved() {
  const { user } = useUser();
  const { bookmarkedListings, isLoading } = useBookmarks();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/login");
    return null;
  }

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Saved Listings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-[400px]" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Saved Listings</CardTitle>
        </CardHeader>
        <CardContent>
          {bookmarkedListings && bookmarkedListings.length > 0 ? (
            <ListingGrid listings={bookmarkedListings} />
          ) : (
            <p className="text-center text-muted-foreground py-8">
              You haven't saved any listings yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
