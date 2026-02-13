import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAllStates, useAllDistricts, useAllCategories } from "@/hooks/useData";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Plus, MapPin, Tag } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import AdminOverview from "@/pages/admin/AdminOverview";

const AdminDashboard = () => {
  const queryClient = useQueryClient();
  const { data: states } = useAllStates();
  const { data: districts } = useAllDistricts();
  const { data: categories } = useAllCategories();

  const [newStateName, setNewStateName] = useState("");
  const [newDistrictName, setNewDistrictName] = useState("");
  const [newDistrictStateId, setNewDistrictStateId] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryIcon, setNewCategoryIcon] = useState("");

  const addState = async () => {
    if (!newStateName.trim()) return;
    const { error } = await supabase.from("states").insert({ name: newStateName.trim() });
    if (error) toast.error(error.message);
    else { toast.success("State added"); setNewStateName(""); queryClient.invalidateQueries({ queryKey: ["all-states"] }); queryClient.invalidateQueries({ queryKey: ["states"] }); }
  };

  const toggleState = async (id: string, isActive: boolean) => {
    const { error } = await supabase.from("states").update({ is_active: isActive }).eq("id", id);
    if (error) toast.error(error.message);
    else queryClient.invalidateQueries({ queryKey: ["all-states"] });
  };

  const addDistrict = async () => {
    if (!newDistrictName.trim() || !newDistrictStateId) return;
    const { error } = await supabase.from("districts").insert({ name: newDistrictName.trim(), state_id: newDistrictStateId });
    if (error) toast.error(error.message);
    else { toast.success("District added"); setNewDistrictName(""); setNewDistrictStateId(""); queryClient.invalidateQueries({ queryKey: ["all-districts"] }); }
  };

  const toggleDistrict = async (id: string, isActive: boolean) => {
    const { error } = await supabase.from("districts").update({ is_active: isActive }).eq("id", id);
    if (error) toast.error(error.message);
    else queryClient.invalidateQueries({ queryKey: ["all-districts"] });
  };

  const addCategory = async () => {
    if (!newCategoryName.trim()) return;
    const { error } = await supabase.from("categories").insert({ name: newCategoryName.trim(), icon: newCategoryIcon.trim() || null });
    if (error) toast.error(error.message);
    else { toast.success("Category added"); setNewCategoryName(""); setNewCategoryIcon(""); queryClient.invalidateQueries({ queryKey: ["all-categories"] }); queryClient.invalidateQueries({ queryKey: ["categories"] }); }
  };

  const toggleCategory = async (id: string, isActive: boolean) => {
    const { error } = await supabase.from("categories").update({ is_active: isActive }).eq("id", id);
    if (error) toast.error(error.message);
    else queryClient.invalidateQueries({ queryKey: ["all-categories"] });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <AdminOverview />

      <Tabs defaultValue="states" className="space-y-4">
        <TabsList className="bg-secondary border border-border">
          <TabsTrigger value="states">States</TabsTrigger>
          <TabsTrigger value="districts">Districts</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        {/* STATES TAB */}
        <TabsContent value="states" className="space-y-4">
          <div className="flex gap-2">
            <Input value={newStateName} onChange={(e) => setNewStateName(e.target.value)} placeholder="State name" className="bg-secondary border-border max-w-xs" />
            <Button onClick={addState} className="gold-gradient text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Add</Button>
          </div>
          <div className="space-y-2">
            {states?.map((s) => (
              <div key={s.id} className="glass-card p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="font-medium">{s.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{s.is_active ? "Active" : "Disabled"}</span>
                  <Switch checked={s.is_active} onCheckedChange={(v) => toggleState(s.id, v)} />
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* DISTRICTS TAB */}
        <TabsContent value="districts" className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Select value={newDistrictStateId} onValueChange={setNewDistrictStateId}>
              <SelectTrigger className="bg-secondary border-border w-48"><SelectValue placeholder="Select state" /></SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {states?.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input value={newDistrictName} onChange={(e) => setNewDistrictName(e.target.value)} placeholder="District name" className="bg-secondary border-border max-w-xs" />
            <Button onClick={addDistrict} className="gold-gradient text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Add</Button>
          </div>
          <div className="space-y-2">
            {districts?.map((d: any) => (
              <div key={d.id} className="glass-card p-3 flex items-center justify-between">
                <div>
                  <span className="font-medium">{d.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">({d.states?.name})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{d.is_active ? "Active" : "Disabled"}</span>
                  <Switch checked={d.is_active} onCheckedChange={(v) => toggleDistrict(d.id, v)} />
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* CATEGORIES TAB */}
        <TabsContent value="categories" className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            <Input value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="Category name" className="bg-secondary border-border max-w-xs" />
            <Input value={newCategoryIcon} onChange={(e) => setNewCategoryIcon(e.target.value)} placeholder="Icon (optional)" className="bg-secondary border-border w-32" />
            <Button onClick={addCategory} className="gold-gradient text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Add</Button>
          </div>
          <div className="space-y-2">
            {categories?.map((c) => (
              <div key={c.id} className="glass-card p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-primary" />
                  <span className="font-medium">{c.name}</span>
                  {c.icon && <span className="text-xs text-muted-foreground">({c.icon})</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{c.is_active ? "Active" : "Disabled"}</span>
                  <Switch checked={c.is_active} onCheckedChange={(v) => toggleCategory(c.id, v)} />
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
