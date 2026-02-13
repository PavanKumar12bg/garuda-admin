import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import SkeletonCard from "@/components/SkeletonCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Star, User, Phone } from "lucide-react";
import { toast } from "sonner";
import { useAllListings } from "@/hooks/useData";

function useAllReviews() {
  return useQuery({
    queryKey: ["all-reviews"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*, listings(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

const AdminReviews = () => {
  const queryClient = useQueryClient();
  const { data: reviews, isLoading } = useAllReviews();
  const { data: listings } = useAllListings();
  const [listingFilter, setListingFilter] = useState<string>("all");

  const filteredReviews = reviews?.filter(
    (r) => listingFilter === "all" || r.listing_id === listingFilter
  );

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Review deleted");
      queryClient.invalidateQueries({ queryKey: ["all-reviews"] });
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Filter by listing */}
      <div className="max-w-xs">
        <Select value={listingFilter} onValueChange={setListingFilter}>
          <SelectTrigger className="bg-secondary border-border">
            <SelectValue placeholder="Filter by listing" />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border max-h-60">
            <SelectItem value="all">All Listings</SelectItem>
            {listings?.map((l) => (
              <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReviews?.map((review) => (
            <div key={review.id} className="glass-card glow-border p-4 flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="font-semibold text-sm">{review.name}</span>
                  {review.phone && (
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {review.phone}
                    </span>
                  )}
                </div>
                {review.rating && (
                  <div className="flex items-center gap-1 mb-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < review.rating! ? "text-primary fill-primary" : "text-muted-foreground"}`}
                      />
                    ))}
                  </div>
                )}
                {review.review && (
                  <p className="text-sm text-muted-foreground">{review.review}</p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Listing: <span className="text-foreground">{(review.listings as any)?.name || "Unknown"}</span>
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive flex-shrink-0"
                onClick={() => handleDelete(review.id)}
                title="Delete review"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          {filteredReviews?.length === 0 && (
            <div className="glass-card p-8 text-center text-muted-foreground">No reviews found.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
