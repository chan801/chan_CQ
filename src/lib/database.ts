import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || "https://your-project.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "your-anon-key";

export const supabase = createClient(supabaseUrl, supabaseKey);

// Database types
export interface GameProgress {
  id?: string;
  user_id: string;
  level_id: number;
  completed: boolean;
  score?: number;
  completed_at?: string;
  created_at?: string;
}

export interface UserProfile {
  id: string;
  username?: string;
  total_score: number;
  levels_completed: number;
  created_at?: string;
}

// Database functions
export const saveGameProgress = async (
  progress: Omit<GameProgress, "id" | "created_at">,
) => {
  try {
    const { data, error } = await supabase
      .from("game_progress")
      .upsert(progress, { onConflict: "user_id,level_id" })
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error saving game progress:", error);
    return null;
  }
};

export const getGameProgress = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("game_progress")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching game progress:", error);
    return [];
  }
};

export const getUserProfile = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("user_profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error && error.code !== "PGRST116") throw error;
    return data;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
};

export const updateUserProfile = async (
  userId: string,
  updates: Partial<UserProfile>,
) => {
  try {
    const { data, error } = await supabase
      .from("user_profiles")
      .upsert({ id: userId, ...updates }, { onConflict: "id" })
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error updating user profile:", error);
    return null;
  }
};
