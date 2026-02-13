import { useAllListings, useAllStates, useAllCategories } from "@/hooks/useData";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import SkeletonCard from "@/components/SkeletonCard";
import { FileText, CheckCircle, XCircle, Clock, Users, Star, MapPin, Tag } from "lucide-react";

function useReviewStats() {
  return useQuery({
    queryKey: ["review-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.from("reviews").select("rating").not("rating", "is", null);
      if (error) throw error;
      const count = data?.length ?? 0;
      const avg = count > 0 ? data.reduce((a, r) => a + (r.rating ?? 0), 0) / count : 0;
      return { count, avg: parseFloat(avg.toFixed(1)) };
    },
  });
}

function useProfilesCount() {
  return useQuery({
    queryKey: ["profiles-count-analytics"],
    queryFn: async () => {
      const { count, error } = await supabase.from("profiles").select("*", { count: "exact", head: true });
      if (error) throw error;
      return count ?? 0;
    },
  });
}

const AdminAnalytics = () => {
  const { data: listings, isLoading: listingsLoading } = useAllListings();
  const { data: states } = useAllStates();
  const { data: categories } = useAllCategories();
  const { data: reviewStats, isLoading: reviewsLoading } = useReviewStats();
  const { data: usersCount, isLoading: usersLoading } = useProfilesCount();

  const isLoading = listingsLoading || reviewsLoading || usersLoading;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const total = listings?.length ?? 0;
  const approved = listings?.filter((l) => l.status === "approved").length ?? 0;
  const rejected = listings?.filter((l) => l.status === "rejected").length ?? 0;
  const pending = listings?.filter((l) => l.status === "pending").length ?? 0;
  const verified = listings?.filter((l) => l.verified).length ?? 0;

  // Top states by listing count
  const stateCount: Record<string, number> = {};
  listings?.forEach((l) => {
    const name = (l.states as any)?.name || "Unknown";
    stateCount[name] = (stateCount[name] || 0) + 1;
  });
  const topStates = Object.entries(stateCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Top categories by listing count
  const catCount: Record<string, number> = {};
  listings?.forEach((l) => {
    const name = (l.categories as any)?.name || "Unknown";
    catCount[name] = (catCount[name] || 0) + 1;
  });
  const topCategories = Object.entries(catCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const summaryCards = [
    { label: "Total Listings", value: total, icon: FileText, color: "text-primary" },
    { label: "Approved", value: approved, icon: CheckCircle, color: "text-success" },
    { label: "Rejected", value: rejected, icon: XCircle, color: "text-destructive" },
    { label: "Pending", value: pending, icon: Clock, color: "text-warning" },
    { label: "Verified", value: verified, icon: Star, color: "text-primary" },
    { label: "Total Users", value: usersCount ?? 0, icon: Users, color: "text-accent" },
    { label: "Total Reviews", value: reviewStats?.count ?? 0, icon: Star, color: "text-primary" },
    { label: "Avg. Rating", value: reviewStats?.avg ?? "—", icon: Star, color: "text-warning" },
    { label: "States", value: states?.length ?? 0, icon: MapPin, color: "text-primary" },
    { label: "Categories", value: categories?.length ?? 0, icon: Tag, color: "text-accent" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {summaryCards.map((card) => (
          <div key={card.label} className="glass-card glow-border p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{card.label}</p>
              <p className="text-xl font-display font-bold">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Top States & Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card glow-border p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" /> Top States
          </h3>
          <div className="space-y-2">
            {topStates.map(([name, count], i) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{i + 1}. {name}</span>
                <span className="text-muted-foreground">{count} listings</span>
              </div>
            ))}
            {topStates.length === 0 && <p className="text-sm text-muted-foreground">No data yet</p>}
          </div>
        </div>
        <div className="glass-card glow-border p-5">
          <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
            <Tag className="w-4 h-4 text-primary" /> Top Categories
          </h3>
          <div className="space-y-2">
            {topCategories.map(([name, count], i) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{i + 1}. {name}</span>
                <span className="text-muted-foreground">{count} listings</span>
              </div>
            ))}
            {topCategories.length === 0 && <p className="text-sm text-muted-foreground">No data yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
