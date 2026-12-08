"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import type { University } from "@/data/mockJobs";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { isAdminUser } from "@/lib/auth";

export interface StudentProfile {
  fullName: string;
  phone: string;
  school: string;
  availableHours: string;
}

export interface AuthUserInfo {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  isAdmin: boolean;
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
  authUser: AuthUserInfo | null;
  isAuthLoading: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signOutUser: () => Promise<void>;
}

const SAVED_JOBS_KEY = "vlsv_dn_saved_jobs";
const STUDENT_PROFILE_KEY = "vlsv_dn_student_profile";

const StudentAppContext = createContext<StudentAppContextValue | undefined>(
  undefined
);

function mapUserToAuthInfo(user: User): AuthUserInfo {
  const email = user.email ?? "";
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawFullName =
    typeof meta.full_name === "string" && meta.full_name.trim()
      ? meta.full_name.trim()
      : typeof meta.name === "string" && meta.name.trim()
      ? meta.name.trim()
      : email
      ? email.split("@")[0]
      : "Sinh viên Đà Nẵng";

  const avatarUrl =
    typeof meta.avatar_url === "string" && meta.avatar_url.trim()
      ? meta.avatar_url.trim()
      : typeof meta.picture === "string" && meta.picture.trim()
      ? meta.picture.trim()
      : "";

  return {
    id: user.id,
    email,
    fullName: rawFullName,
    avatarUrl,
    isAdmin: isAdminUser(user),
  };
}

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

  const [authUser, setAuthUser] = useState<AuthUserInfo | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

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

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setIsAuthLoading(false);
      return;
    }

    let isMounted = true;
    const supabase = createClient();

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!isMounted) return;
        setAuthUser(data.user ? mapUserToAuthInfo(data.user) : null);
      })
      .catch(() => {
        if (!isMounted) return;
        setAuthUser(null);
      })
      .finally(() => {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setAuthUser(session?.user ? mapUserToAuthInfo(session.user) : null);
      setIsAuthLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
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

  const openAuthModal = useCallback(() => setIsAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);

  const signOutUser = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setAuthUser(null);
      return;
    }
    const supabase = createClient();
    await supabase.auth.signOut();
    setAuthUser(null);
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
        authUser,
        isAuthLoading,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        signOutUser,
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
