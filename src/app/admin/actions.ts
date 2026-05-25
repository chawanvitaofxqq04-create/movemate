"use server";

import { supabaseAdmin } from "@/utils/supabase/admin";

export async function fetchAllProfiles() {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (error) {
    console.error("Error fetching profiles:", error);
    return { data: null, error: error.message };
  }
  return { data, error: null };
}

export async function fetchAllBookings() {
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (error) {
    console.error("Error fetching bookings:", error);
    return { data: null, error: error.message };
  }
  return { data, error: null };
}
