import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useMyListings, useStates, useDistricts, useCategories } from "@/hooks/useData";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import ListingCard from "@/components/ListingCard";
import SkeletonCard from "@/components/SkeletonCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, FileText } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

const listingSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  description: z.string().trim().max(1000).optional(),
  address: z.string().trim().max(500).optional(),
  state_id: z.string().uuid("Select a state"),
  district_id: z.string().uuid("Select a district"),
  category_id: z.string().uuid("Select a category"),
});

const UserPanel = () => {
  const { user } = useAuth();
  const { data: listings, isLoading } = useMyListings(user?.id);
  const { data: states } = useStates();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { data: categories } = useCategories();
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", description: "", address: "", state_id: "", district_id: "", category_id: "" });
  const [saving, setSaving] = useState(false);

  const { data: districts } = useDistricts(form.state_id || undefined);

  const resetForm = () => {
    setForm({ name: "", description: "", address: "", state_id: "", district_id: "", category_id: "" });
    setEditId(null);
  };

  const openEdit = (listing: any) => {
    setForm({
      name: listing.name,
      description: listing.description || "",
      address: listing.address || "",
      state_id: listing.state_id,
      district_id: listing.district_id,
      category_id: listing.category_id,
    });
    setEditId(listing.id);
    setDialogOpen(true);
  };
  const uploadMainImage = async (file: File) => {
  const fileName = `${Date.now()}-${file.name}`;

  const { error } = await supabase.storage
    .from("listings")
    .upload(fileName, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from("listings")
    .getPublicUrl(fileName);

  return data.publicUrl;
};

  const handleSave = async () => {
    const parsed = listingSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.errors[0].message);
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        const { error } = await supabase
          .from("listings")
          .update({
            name: parsed.data.name,
            description: parsed.data.description || null,
            address: parsed.data.address || null,
            state_id: parsed.data.state_id,
            district_id: parsed.data.district_id,
            category_id: parsed.data.category_id,
          })
          .eq("id", editId)
          .eq("created_by", user!.id);
        if (error) throw error;
        toast.success("Listing updated!");
      } else {

  if (!imageFile) {
    toast.error("Main Image is required");
    setSaving(false);
    return;
  }

  const imageUrl = await uploadMainImage(imageFile);

  const { error } = await supabase.from("listings").insert({
    name: parsed.data.name,
    description: parsed.data.description || null,
    address: parsed.data.address || null,
    state_id: parsed.data.state_id,
    district_id: parsed.data.district_id,
    category_id: parsed.data.category_id,
    created_by: user!.id,
    created_by_role: "user",
    status: "pending",
    verified: false,
    main_image: imageUrl,   // 🔥 VERY IMPORTANT
  });

  if (error) throw error;

  toast.success("Listing submitted for review!");
}

      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      setDialogOpen(false);
      resetForm();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this listing?")) return;
    const { error } = await supabase.from("listings").delete().eq("id", id).eq("created_by", user!.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Listing deleted");
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-display font-bold">My Panel</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your listings</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gold-gradient text-primary-foreground font-semibold">
                <Plus className="w-4 h-4 mr-1" /> Add Listing
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-display">{editId ? "Edit Listing" : "New Listing"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Name *</label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-secondary border-border" placeholder="Business name" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Description</label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-secondary border-border" placeholder="Brief description" rows={3} />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Address</label>
                  <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="bg-secondary border-border" placeholder="Full address" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">State *</label>
                    <Select value={form.state_id} onValueChange={(v) => setForm({ ...form, state_id: v, district_id: "" })}>
                      <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="State" /></SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {states?.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">District *</label>
                    <Select value={form.district_id} onValueChange={(v) => setForm({ ...form, district_id: v })} disabled={!form.state_id}>
                      <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="District" /></SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {districts?.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Category *</label>
                    <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
                      <SelectTrigger className="bg-secondary border-border"><SelectValue placeholder="Category" /></SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {categories?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
  <label className="text-sm text-muted-foreground mb-1 block">
    Main Image *
  </label>
  <Input
    type="file"
    accept="image/*"
    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
    className="bg-secondary border-border"
  />
</div>

                
                <Button onClick={handleSave} className="w-full gold-gradient text-primary-foreground font-semibold" disabled={saving}>
                  {saving ? "Saving..." : editId ? "Update Listing" : "Submit for Review"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : listings && listings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((listing) => (
              <div key={listing.id} className="relative group">
                <ListingCard
                  mainImage={listings.main_image}
                  name={listing.name}
                  description={listing.description}
                  address={listing.address}
                  categoryName={(listing.categories as any)?.name || ""}
                  stateName={(listing.states as any)?.name || ""}
                  districtName={(listing.districts as any)?.name || ""}
                  verified={listing.verified}
                  status={listing.status}
                />
                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="secondary" className="h-7 w-7" onClick={() => openEdit(listing)}>
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="icon" variant="destructive" className="h-7 w-7" onClick={() => handleDelete(listing.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg mb-2">No listings yet</h3>
            <p className="text-muted-foreground text-sm mb-4">Add your first listing to get started.</p>
            <Button className="gold-gradient text-primary-foreground" onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-1" /> Add Listing
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserPanel;
