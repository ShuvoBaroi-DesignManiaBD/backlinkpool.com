"use server";
// create a function to get the profile of a publisher from the supabase database's "profiles" table

import { createClient } from "@/lib/supabase/server";

export const getOrders = async (id: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("publisher_id", id);
    console.log("data", data);
  if (error) {
    throw error;
  }
  return data;
};
