import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import SkeletonCard from "@/components/SkeletonCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, User, ShieldPlus, ShieldMinus } from "lucide-react";
import { toast } from "sonner";

function useAllProfiles() {
  return useQuery({
    queryKey: ["admin-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

function useAllRoles() {
  return useQuery({
    queryKey: ["admin-roles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("*");
      if (error) throw error;
      return data;
    },
  });
}

const AdminUsers = () => {
  const queryClient = useQueryClient();
  const { data: profiles, isLoading: profilesLoading } = useAllProfiles();
  const { data: roles, isLoading: rolesLoading } = useAllRoles();

  const isLoading = profilesLoading || rolesLoading;

  const getUserRole = (userId: string) => {
    return roles?.find((r) => r.user_id === userId && r.role === "admin") ? "admin" : "user";
  };

  const promoteToAdmin = async (userId: string) => {
    if (!confirm("Promote this user to admin?")) return;
    const { error } = await supabase.from("user_roles").insert({ user_id: userId, role: "admin" });
    if (error) toast.error(error.message);
    else {
      toast.success("User promoted to admin");
      queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
    }
  };

  const removeAdmin = async (userId: string) => {
    if (!confirm("Remove admin role from this user?")) return;
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", "admin");
    if (error) toast.error(error.message);
    else {
      toast.success("Admin role removed");
      queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : (
        <div className="space-y-3">
          {profiles?.map((profile) => {
            const role = getUserRole(profile.user_id);
            return (
              <div key={profile.id} className="glass-card glow-border p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  {role === "admin" ? (
                    <Shield className="w-5 h-5 text-primary" />
                  ) : (
                    <User className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {profile.display_name || profile.email || "Unknown"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge
                    variant={role === "admin" ? "default" : "secondary"}
                    className={role === "admin" ? "gold-gradient text-primary-foreground border-0" : ""}
                  >
                    {role}
                  </Badge>
                  {role === "admin" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={() => removeAdmin(profile.user_id)}
                    >
                      <ShieldMinus className="w-4 h-4 mr-1" /> Remove Admin
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-primary border-primary/30 hover:bg-primary/10"
                      onClick={() => promoteToAdmin(profile.user_id)}
                    >
                      <ShieldPlus className="w-4 h-4 mr-1" /> Make Admin
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
          {profiles?.length === 0 && (
            <div className="glass-card p-8 text-center text-muted-foreground">No users found.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
