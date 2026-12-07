import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type AdminProfile = {
  id: string;
  full_name: string;
  role: "super_admin" | "content_admin";
};

/** Cached current user for the request (React dedupes within a render pass). */
export const getSessionUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/**
 * Secure admin gate. Verifies the session against Supabase Auth and confirms the
 * profile role in the database. Redirects to the login page when not authorised.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || (profile.role !== "super_admin" && profile.role !== "content_admin")) {
    redirect("/admin/login");
  }

  return { supabase, user, profile: profile as AdminProfile };
}