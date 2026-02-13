import { useAllListings, useAllCategories, useAllStates } from "@/hooks/useData";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { FileText, CheckCircle, Users, Star, BarChart3 } from "lucide-react";
import SkeletonCard from "@/components/SkeletonCard";

function useReviewsCount() {
  return useQuery({
    queryKey: ["reviews-count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("reviews")
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });
}

function useUsersCount() {
  return useQuery({
    queryKey: ["profiles-count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });
}

function useAverageRating() {
  return useQuery({
    queryKey: ["average-rating"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("rating")
        .not("rating", "is", null);
      if (error) throw error;
      if (!data || data.length === 0) return 0;
      const sum = data.reduce((acc, r) => acc + (r.rating ?? 0), 0);
      return parseFloat((sum / data.length).toFixed(1));
    },
  });
}

const AdminOverview = () => {
  const { data: listings, isLoading: listingsLoading } = useAllListings();
  const { data: reviewsCount, isLoading: reviewsLoading } = useReviewsCount();
  const { data: usersCount, isLoading: usersLoading } = useUsersCount();
  const { data: avgRating, isLoading: ratingLoading } = useAverageRating();

  const totalListings = listings?.length ?? 0;
  const approvedListings = listings?.filter((l) => l.status === "approved").length ?? 0;
  const pendingListings = listings?.filter((l) => l.status === "pending").length ?? 0;

  const isLoading = listingsLoading || reviewsLoading || usersLoading || ratingLoading;

  const cards = [
    { label: "Total Listings", value: totalListings, icon: FileText, color: "text-primary" },
    { label: "Approved", value: approvedListings, icon: CheckCircle, color: "text-success" },
    { label: "Pending", value: pendingListings, icon: BarChart3, color: "text-warning" },
    { label: "Total Users", value: usersCount ?? 0, icon: Users, color: "text-accent" },
    { label: "Total Reviews", value: reviewsCount ?? 0, icon: Star, color: "text-primary" },
    { label: "Avg. Rating", value: avgRating ?? "—", icon: Star, color: "text-warning" },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="glass-card glow-border p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-2xl font-display font-bold">{card.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOverview;
