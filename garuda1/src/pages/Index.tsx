import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import ListingCard from "@/components/ListingCard";
import SkeletonCard from "@/components/SkeletonCard";
import { useStates, useDistricts, useCategories, usePublicListings } from "@/hooks/useData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { MapPin, Filter, ChevronRight, Search, UserCheck } from "lucide-react";
const Index = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [stateId, setStateId] = useState(searchParams.get("state") || "");
  const [districtId, setDistrictId] = useState(searchParams.get("district") || "");
  const [categoryId, setCategoryId] = useState(searchParams.get("category") || "");
  const {
    data: states,
    isLoading: statesLoading
  } = useStates();
  const {
    data: districts,
    isLoading: districtsLoading
  } = useDistricts(stateId || undefined);
  const {
    data: categories,
    isLoading: categoriesLoading
  } = useCategories();
  const {
    data: listings,
    isLoading: listingsLoading
  } = usePublicListings(stateId || undefined, districtId || undefined, categoryId || undefined);
  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key === "state") {
      params.delete("district");
      setDistrictId("");
    }
    setSearchParams(params);
  };
  const currentStep = !stateId ? 1 : !districtId ? 2 : 3;
  return <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container mx-auto px-4 py-16 md:py-24 relative">
          <div className="max-w-3xl mx-auto text-center space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 text-primary text-sm font-medium">
              <UserCheck className="w-4 h-4" />
              Verified & Trusted Reviews
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tight">
              Discover <span className="gold-text">Verified</span> Local Businesses
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Find trusted, location-based listings with verified reviews. Filter by state, district, and category.
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="container mx-auto px-4 -mt-4 pb-8">
        <div className="glass-card glow-border p-6 md:p-8 max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <Filter className="w-5 h-5 text-primary" />
            <h2 className="font-display font-semibold text-lg">Find Listings</h2>
            <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
              {[1, 2, 3].map(step => <div key={step} className="flex items-center gap-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step <= currentStep ? "gold-gradient text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                    {step}
                  </div>
                  {step < 3 && <ChevronRight className="w-3 h-3 text-muted-foreground" />}
                </div>)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">State</label>
              <Select value={stateId} onValueChange={v => {
              setStateId(v);
              updateFilters("state", v);
            }}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue placeholder={statesLoading ? "Loading..." : "Select State"} />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {states?.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">District</label>
              <Select value={districtId} onValueChange={v => {
              setDistrictId(v);
              updateFilters("district", v);
            }} disabled={!stateId}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue placeholder={!stateId ? "Select state first" : districtsLoading ? "Loading..." : "Select District"} />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {districts?.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Category</label>
              <Select value={categoryId} onValueChange={v => {
              setCategoryId(v);
              updateFilters("category", v);
            }}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue placeholder={categoriesLoading ? "Loading..." : "Select Category"} />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {categories?.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {(stateId || districtId || categoryId) && <Button variant="ghost" size="sm" className="mt-4 text-muted-foreground" onClick={() => {
          setStateId("");
          setDistrictId("");
          setCategoryId("");
          setSearchParams({});
        }}>
              Clear all filters
            </Button>}
        </div>
      </section>

      {/* Listings */}
      <section className="container mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-semibold text-xl flex items-center gap-2">
            <Search className="w-5 h-5 text-primary" />
            {listings?.length ?? 0} Verified Listings
          </h2>
        </div>

        {listingsLoading ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({
          length: 6
        }).map((_, i) => <SkeletonCard key={i} />)}
          </div> : listings && listings.length > 0 ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map(listing => <ListingCard key={listing.id} name={listing.name} description={listing.description} address={listing.address} categoryName={(listing.categories as any)?.name || ""} stateName={(listing.states as any)?.name || ""} districtName={(listing.districts as any)?.name || ""} verified={listing.verified} status={listing.status} />)}
          </div> : <div className="glass-card p-12 text-center">
            <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg mb-2">No listings found</h3>
            <p className="text-muted-foreground text-sm">
              {stateId || districtId || categoryId ? "Try adjusting your filters to see more results." : "No verified listings yet. Check back soon!"}
            </p>
          </div>}
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2026 Garuda Reviews. Verified. Trusted. Local.</p>
        </div>
      </footer>
    </div>;
};
export default Index;