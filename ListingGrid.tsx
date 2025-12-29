import ListingCard from "./ListingCard";
import type { Listing } from "db/schema";

interface ListingGridProps {
  listings: Listing[];
  onDelete?: () => void;
}

export default function ListingGrid({ listings, onDelete }: ListingGridProps) {
  if (!listings?.length) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No listings found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-6">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} onDelete={onDelete} />
      ))}
    </div>
  );
}
