import { useUser } from "@/hooks/use-user";
import { useListings } from "@/hooks/use-listings";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ListingGrid from "@/components/listings/ListingGrid";
import { Shield, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import useSWR from "swr";
import type { User } from "db/schema";

interface SellerProfileProps {
  params: {
    id: string;
  };
}

export default function SellerProfile({ params }: SellerProfileProps) {
  const [, setLocation] = useLocation();
  const { data: seller, error: sellerError, isLoading: isSellerLoading } = useSWR<User>(
    `/api/users/${params.id}`
  );
  const { listings: allListings } = useListings();
  
  const sellerListings = allListings?.filter(
    (listing) => listing.userId === parseInt(params.id) && listing.status === "active"
  ) || [];

  if (sellerError) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center">Seller not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSellerLoading || !seller) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Seller Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold">{seller.username}</h2>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Member since {formatDistanceToNow(new Date(seller.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
              {seller.isVerifiedSeller && (
                <div className="flex items-center gap-2 text-primary">
                  <Shield className="h-5 w-5" />
                  <span>Verified Seller</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Listings</CardTitle>
        </CardHeader>
        <CardContent>
          {sellerListings.length > 0 ? (
            <ListingGrid listings={sellerListings} />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No active listings
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
