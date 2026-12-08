import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { DbJobRow } from "@/lib/jobs";
import type { AdminApplicationRow } from "@/lib/admin";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const [jobsRes, applicationsRes, subscribersRes] = await Promise.all([
    supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("subscribers")
      .select("id", { count: "exact", head: true }),
  ]);

  const initialJobs = (jobsRes.data ?? []) as DbJobRow[];
  const initialApplications = (applicationsRes.data ??
    []) as AdminApplicationRow[];
  const initialSubscribersCount = subscribersRes.count ?? 0;

  return (
    <AdminDashboard
      initialJobs={initialJobs}
      initialApplications={initialApplications}
      initialSubscribersCount={initialSubscribersCount}
      adminEmail={user.email ?? "Admin"}
    />
  );
}
