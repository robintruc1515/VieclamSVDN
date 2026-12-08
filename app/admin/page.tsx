import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth";
import type { DbJobRow } from "@/lib/jobs";
import type { AdminApplicationRow, AdminJobReportRow } from "@/lib/admin";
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

  if (!isAdminEmail(user.email)) {
    redirect("/");
  }

  const [jobsRes, applicationsRes, subscribersRes, reportsRes] =
    await Promise.all([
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
      supabase
        .from("job_reports")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  const initialJobs = (jobsRes.data ?? []) as DbJobRow[];
  const initialApplications = (applicationsRes.data ??
    []) as AdminApplicationRow[];
  const initialSubscribersCount = subscribersRes.count ?? 0;
  const initialReports = (
    reportsRes.error ? [] : reportsRes.data ?? []
  ) as AdminJobReportRow[];

  return (
    <AdminDashboard
      initialJobs={initialJobs}
      initialApplications={initialApplications}
      initialReports={initialReports}
      initialSubscribersCount={initialSubscribersCount}
      adminEmail={user.email ?? "Admin"}
    />
  );
}
