import { useState } from "react";
import { useAllListings } from "@/hooks/useData";
import { supabase } from "@/integrations/supabase/client";
import SkeletonCard from "@/components/SkeletonCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Check, X, Trash2, Star, CheckCircle, MapPin, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";


const AdminListings = () => {
  const queryClient = useQueryClient();
  const { data: listings, isLoading } = useAllListings();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [imageFile, setImageFile] = useState<File | null>(null);


  const filteredListings = listings?.filter(
    (l) => statusFilter === "all" || l.status === statusFilter
  );

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["all-listings"] });

  const handleApprove = async (id: string) => {
    const { error } = await supabase.from("listings").update({ status: "approved" as any }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Listing approved"); invalidate(); }
  };

  const handleReject = async (id: string) => {
    const { error } = await supabase.from("listings").update({ status: "rejected" as any }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Listing rejected"); invalidate(); }
  };

  const handleVerify = async (id: string, verified: boolean) => {
    const { error } = await supabase.from("listings").update({ verified }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success(verified ? "Verified" : "Unverified"); invalidate(); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this listing?")) return;
    const { error } = await supabase.from("listings").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); invalidate(); }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        {["all", "pending", "approved", "rejected"].map((s) => (
          <Button
            key={s}
            variant={statusFilter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(s)}
            className={statusFilter === s ? "gold-gradient text-primary-foreground" : ""}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredListings?.map((listing) => (
            <div
              key={listing.id}
              className="glass-card glow-border p-4 flex flex-col lg:flex-row lg:items-center gap-4"
            >
              {/* Image */}
              <div className="w-16 h-16 rounded-lg bg-secondary flex-shrink-0 overflow-hidden flex items-center justify-center">
                {listing.main_image ? (
                  <img src={listing.main_image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-muted-foreground" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground truncate">{listing.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {(listing.states as any)?.name} · {(listing.districts as any)?.name} · {(listing.categories as any)?.name}
                </p>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  <Badge
                    variant={listing.status === "approved" ? "default" : listing.status === "rejected" ? "destructive" : "secondary"}
                    className="text-xs"
                  >
                    {listing.status}
                  </Badge>
                  {listing.verified && (
                    <Badge className="gold-gradient text-primary-foreground text-xs border-0">
                      <Star className="w-3 h-3 mr-0.5" /> Verified
                    </Badge>
                  )}
                  {listing.owner_rating && (
                    <Badge variant="outline" className="text-xs">
                      <Star className="w-3 h-3 mr-0.5 text-primary" /> {listing.owner_rating}/5
                    </Badge>
                  )}
                  <Badge variant="outline" className="text-xs">{listing.created_by_role}</Badge>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {listing.status === "pending" && (
                  <>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-success" onClick={() => handleApprove(listing.id)} title="Approve">
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleReject(listing.id)} title="Reject">
                      <X className="w-4 h-4" />
                    </Button>
                  </>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  className={`h-8 w-8 ${listing.verified ? "text-primary" : "text-muted-foreground"}`}
                  onClick={() => handleVerify(listing.id, !listing.verified)}
                  title={listing.verified ? "Remove verification" : "Verify"}
                >
                  <CheckCircle className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => handleDelete(listing.id)} title="Delete">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
          {filteredListings?.length === 0 && (
            <div className="glass-card p-8 text-center text-muted-foreground">No listings found.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminListings;
