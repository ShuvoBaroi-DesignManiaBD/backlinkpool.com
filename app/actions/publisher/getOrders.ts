"use server";
// create a function to get the profile of a publisher from the supabase database's "profiles" table

import { createClient } from "@/lib/supabase/server";

export const getOrders = async ({
  id,
  type = null,
}: {
  id: string;
  type?: "dashboard" | null | undefined;
}) => {
  console.log("id", id);
  console.log("type", type);

  const supabase = await createClient();

  if (type === "dashboard") {
    try {
      const { data: publisher, error: publisherError } = await supabase
        .from("publishers")
        .select("id")
        .eq("profile_id", id);
      console.log("publisher", publisher);
      if (publisherError) {
        throw publisherError;
      }
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("publisher_id", publisher[0]?.id)
        .eq("status", "Completed");
      console.log("data", data);
      if (error) {
        throw error;
      }
      return data;
    } catch (error) {
      throw error;
    }
  } else {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("publisher_id", id)
      .eq("status", "Completed");
    console.log("data", data);
    if (error) {
      throw error;
    }
    return data;
  }
};
