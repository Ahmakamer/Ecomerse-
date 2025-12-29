import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Bookmark, Edit, Trash2, Crown } from "lucide-react";
import { useUser } from "@/hooks/use-user";
import { useBookmarks } from "@/hooks/use-bookmarks";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Listing } from "db/schema";
import { useState } from "react";
import PremiumListingModal from "./PremiumListingModal";
import ImageCarousel from "./ImageCarousel";
import { Badge } from "@/components/ui/badge";
import useSWR from "swr";

interface ListingCardProps {
  listing: Listing;
  onDelete?: () => void;
}

export default function ListingCard({ listing, onDelete }: ListingCardProps) {
  const [, setLocation] = useLocation();
  const { user } = useUser();
  const { toggleBookmark, isBookmarked } = useBookmarks();
  const { toast } = useToast();
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const bookmarked = isBookmarked(listing.id);
  const isOwner = user?.id === listing.userId;

  const { data: premiumStatus, mutate: mutatePremiumStatus } = useSWR(
    isOwner ? `/api/listings/${listing.id}/premium-status` : null
  );

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/listings/${listing.id}`, {
        method: "DELETE",
        credentials: 'include'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete listing");
      }

      toast({
        title: "Success",
        description: "Listing deleted successfully",
      });

      if (onDelete) {
        onDelete();
      }
    } catch (error) {
      console.error('Error deleting listing:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete listing",
        variant: "destructive",
      });
    }
  };

  return (
    <Card 
      className={`h-full flex flex-col transform hover:scale-[1.02] transition-transform duration-200 ${
        listing.isPremium 
          ? 'ring-2 ring-primary shadow-lg bg-gradient-to-b from-primary/5 via-transparent to-transparent' 
          : ''
      }`}
    >
      <CardHeader className="p-0">
        <div className="relative">
          <ImageCarousel 
            images={listing.images || []}
            className="aspect-square sm:aspect-[4/3]"
          />
          {listing.isPremium && (
            <div className="absolute top-2 left-2 bg-primary/90 backdrop-blur-sm text-primary-foreground px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 shadow-md">
              <Crown className="h-3.5 w-3.5" />
              Premium
            </div>
          )}
          {user && !isOwner && (
            <Button
              variant={bookmarked ? "secondary" : "outline"}
              size="icon"
              className="absolute top-2 right-2 h-8 w-8 shadow-md"
              onClick={(e) => {
                e.stopPropagation();
                toggleBookmark(listing.id);
              }}
            >
              <Bookmark className="h-4 w-4" />
            </Button>
          )}
          {isOwner && (
            <div className="absolute top-2 right-2 flex gap-1.5">
              {!listing.isPremium && premiumStatus?.status !== "pending" && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-8 shadow-md bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPremiumModal(true);
                  }}
                >
                  <Crown className="h-4 w-4 mr-1.5" />
                  Upgrade
                </Button>
              )}
              {premiumStatus?.status === "pending" && (
                <Badge variant="secondary" className="h-8 shadow-md">
                  Payment Under Review
                </Badge>
              )}
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 shadow-md"
                onClick={(e) => {
                  e.stopPropagation();
                  setLocation(`/edit-listing/${listing.id}`);
                }}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-8 w-8 shadow-md"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will mark your listing as deleted
                      and it will no longer be visible to other users.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
        <CardTitle className="px-4 pt-3 pb-1 text-sm sm:text-lg line-clamp-2">
          {listing.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 px-4">
        <p className={`text-lg sm:text-2xl font-bold ${listing.isPremium ? 'text-primary' : ''}`}>
          ETB {listing.price.toLocaleString()}
        </p>
        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mt-1">
          {listing.description}
        </p>
      </CardContent>
      <CardFooter className="px-4 pb-3 pt-1">
        <Button 
          className={`w-full h-9 sm:h-10 text-sm sm:text-base ${listing.isPremium ? 'bg-primary hover:bg-primary/90' : ''}`}
          onClick={() => setLocation(`/listing/${listing.id}`)}
        >
          View Details
        </Button>
      </CardFooter>

      {showPremiumModal && (
        <PremiumListingModal
          open={showPremiumModal}
          onOpenChange={setShowPremiumModal}
          listingId={listing.id}
          onSuccess={() => {
            mutatePremiumStatus();
          }}
        />
      )}
    </Card>
  );
}
