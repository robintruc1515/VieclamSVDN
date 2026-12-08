"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface JobViewCounterProps {
  jobId: string;
  initialViews?: number;
  className?: string;
}

export default function JobViewCounter({
  jobId,
  initialViews = 0,
  className = "",
}: JobViewCounterProps) {
  const [views, setViews] = useState<number>(initialViews);

  useEffect(() => {
    setViews(initialViews);
  }, [initialViews]);

  useEffect(() => {
    if (!jobId || !isSupabaseConfigured()) return;

    const storageKey = `svdn_viewed_${jobId}`;
    try {
      if (sessionStorage.getItem(storageKey) === "1") {
        return;
      }
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage access errors in private mode
    }

    let cancelled = false;

    const bumpViews = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.rpc("increment_job_views", {
          p_job_id: jobId,
        });

        if (!cancelled && !error && typeof data === "number") {
          setViews(data);
        }
      } catch {
        // Ignore silently if RPC has not been migrated yet
      }
    };

    void bumpViews();

    return () => {
      cancelled = true;
    };
  }, [jobId]);

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <Eye className="w-3.5 h-3.5 shrink-0" />
      <span>{views.toLocaleString("vi-VN")} lượt xem</span>
    </span>
  );
}
