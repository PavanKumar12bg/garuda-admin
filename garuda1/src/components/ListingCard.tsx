import { Badge } from "@/components/ui/badge";
import { MapPin, CheckCircle, Star } from "lucide-react";

interface ListingCardProps {
  name: string;
  description?: string | null;
  address?: string | null;
  categoryName: string;
  stateName: string;
  districtName: string;
  verified: boolean;
  status: string;
}

const ListingCard = ({
  name,
  description,
  address,
  categoryName,
  stateName,
  districtName,
  verified,
  status,
}: ListingCardProps) => {
  return (
    <div className="glass-card glow-border hover-lift p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display font-semibold text-foreground text-lg leading-tight">{name}</h3>
        {verified && (
          <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
        )}
      </div>

      {description && (
        <p className="text-sm text-muted-foreground line-clamp-2">{description}</p>
      )}

      {address && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="w-3.5 h-3.5" />
          <span>{address}</span>
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap pt-1">
        <Badge variant="outline" className="border-primary/30 text-primary text-xs">
          {categoryName}
        </Badge>
        <Badge variant="secondary" className="text-xs">
          {stateName} · {districtName}
        </Badge>
        {status === "pending" && (
          <Badge className="bg-warning/20 text-warning border-0 text-xs">Pending</Badge>
        )}
        {status === "approved" && !verified && (
          <Badge className="bg-success/20 text-success border-0 text-xs">Approved</Badge>
        )}
        {verified && (
          <Badge className="gold-gradient text-primary-foreground text-xs border-0">
            <Star className="w-3 h-3 mr-0.5" /> Verified
          </Badge>
        )}
        {status === "rejected" && (
          <Badge variant="destructive" className="text-xs">Rejected</Badge>
        )}
      </div>
    </div>
  );
};

export default ListingCard;
