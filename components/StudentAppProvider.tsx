"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { University } from "@/data/mockJobs";

export interface StudentProfile {
  fullName: string;
  phone: string;
  school: string;
  availableHours: string;
}

interface StudentAppContextValue {
  savedJobIds: string[];
  isHydrated: boolean;
  toggleSaveJob: (jobId: string) => void;
  isJobSaved: (jobId: string) => boolean;
  mobileView: "jobs" | "saved";
  setMobileView: (view: "jobs" | "saved") => void;
  mobileUniversity: University | "";
  setMobileUniversity: (uni: University | "") => void;
  isUniSheetOpen: boolean;
  setIsUniSheetOpen: (open: boolean) => void;
  universityCounts: Partial<Record<University, number>>;
  setUniversityCounts: (counts: Partial<Record<University, number>>) => void;
  studentProfile: StudentProfile | null;
  saveStudentProfile: (profile: StudentProfile) => void;
}

const SAVED_JOBS_KEY = "vlsv_dn_saved_jobs";
const STUDENT_PROFILE_KEY = "vlsv_dn_student_profile";

const StudentAppContext = createContext<StudentAppContextValue | undefined>(
  undefined
);

export function StudentAppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(
    null
  );
  const [isHydrated, setIsHydrated] = useState(false);
  const [mobileView, setMobileView] = useState<"jobs" | "saved">("jobs");
  const [mobileUniversity, setMobileUniversity] = useState<University | "">("");
  const [isUniSheetOpen, setIsUniSheetOpen] = useState(false);
  const [universityCounts, setUniversityCounts] = useState<
    Partial<Record<University, number>>
  >({});

  useEffect(() => {
    try {
      const rawSaved = window.localStorage.getItem(SAVED_JOBS_KEY);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (Array.isArray(parsed)) {
          setSavedJobIds(parsed.filter((item) => typeof item === "string"));
        }
      }

      const rawProfile = window.localStorage.getItem(STUDENT_PROFILE_KEY);
      if (rawProfile) {
        const parsedProfile = JSON.parse(rawProfile);
        if (parsedProfile && typeof parsedProfile === "object") {
          setStudentProfile({
            fullName: String(parsedProfile.fullName || ""),
            phone: String(parsedProfile.phone || ""),
            school: String(parsedProfile.school || ""),
            availableHours: String(parsedProfile.availableHours || ""),
          });
        }
      }
    } catch {
      // Ignore storage parse errors cleanly
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const toggleSaveJob = useCallback((jobId: string) => {
    setSavedJobIds((prev) => {
      const next = prev.includes(jobId)
        ? prev.filter((id) => id !== jobId)
        : [...prev, jobId];
      try {
        window.localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const isJobSaved = useCallback(
    (jobId: string) => savedJobIds.includes(jobId),
    [savedJobIds]
  );

  const saveStudentProfile = useCallback((profile: StudentProfile) => {
    setStudentProfile(profile);
    try {
      window.localStorage.setItem(
        STUDENT_PROFILE_KEY,
        JSON.stringify(profile)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  return (
    <StudentAppContext.Provider
      value={{
        savedJobIds,
        isHydrated,
        toggleSaveJob,
        isJobSaved,
        mobileView,
        setMobileView,
        mobileUniversity,
        setMobileUniversity,
        isUniSheetOpen,
        setIsUniSheetOpen,
        universityCounts,
        setUniversityCounts,
        studentProfile,
        saveStudentProfile,
      }}
    >
      {children}
    </StudentAppContext.Provider>
  );
}

export function useStudentApp() {
  const ctx = useContext(StudentAppContext);
  if (!ctx) {
    throw new Error("useStudentApp must be used inside StudentAppProvider");
  }
  return ctx;
}
