import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

export function useStates() {
  return useQuery({
    queryKey: ["states"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("states")
        .select("*")
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useDistricts(stateId?: string) {
  return useQuery({
    queryKey: ["districts", stateId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("districts")
        .select("*")
        .eq("state_id", stateId!)
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data;
    },
    enabled: !!stateId,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function usePublicListings(stateId?: string, districtId?: string, categoryId?: string) {
  return useQuery({
    queryKey: ["public-listings", stateId, districtId, categoryId],
    queryFn: async () => {
      let query = supabase
        .from("listings")
        .select("*, states(name), districts(name), categories(name)")
        .eq("status", "approved")
        .eq("verified", true)
        .order("created_at", { ascending: false });

      if (stateId) query = query.eq("state_id", stateId);
      if (districtId) query = query.eq("district_id", districtId);
      if (categoryId) query = query.eq("category_id", categoryId);

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useMyListings(userId?: string) {
  return useQuery({
    queryKey: ["my-listings", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*, states(name), districts(name), categories(name)")
        .eq("created_by", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export function useAllListings() {
  return useQuery({
    queryKey: ["all-listings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*, states(name), districts(name), categories(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAllStates() {
  return useQuery({
    queryKey: ["all-states"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("states")
        .select("*")
        .order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useAllDistricts() {
  return useQuery({
    queryKey: ["all-districts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("districts")
        .select("*, states(name)")
        .order("name");
      if (error) throw error;
      return data;
    },
  });
}

export function useAllCategories() {
  return useQuery({
    queryKey: ["all-categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .order("name");
      if (error) throw error;
      return data;
    },
  });
}
