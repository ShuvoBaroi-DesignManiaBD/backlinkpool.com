"use client";

import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import supabaseClient from "@/lib/supabase/client";
import { User as SupabaseUser, SupabaseClient } from "@supabase/supabase-js";
import { LoadingScreen } from "@/components/loading-screen";
import { AnimatePresence } from "framer-motion";

/**
 * User type definition
 * @typedef {Object} User
 * @property {string} id - Unique user identifier
 * @property {string} name - User's display name
 * @property {string} username - User's username (derived from name)
 * @property {string} email - User's email address
 * @property {string} role - User's role (publisher, client, writer, or admin)
 */
export type User = {
  id: string;
  name: string;
  username?: string; // Optional username property
  email: string;
  role: "publisher" | "client" | "writer" | "admin";
  balance?: number;
  subscription_plan?: string;
  subscription_status?: string;
  publisher_type?: string;
};

export type RegisterData = {
  name: string;
  email: string;
  password: string;
  role: string;
  publisherType?: string;
  website?: string;
  niche?: string;
  country?: string;
  language?: string;
  company?: string;
  specialties?: string;
  experience?: string;
};

/**
 * Authentication context type definition
 * @typedef {Object} AuthContextType
 * @property {User|null} user - Current authenticated user
 * @property {boolean} isLoading - Loading state indicator
 * @property {boolean} isAuthenticated - Authentication status indicator
 * @property {Function} login - Login function
 * @property {Function} register - Registration function
 * @property {Function} logout - Logout function
 */
type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<void>;
  resetPassword: (
    newPassword: string,
  ) => Promise<{ success: boolean; error?: any }>;
  isLoggingOut: boolean;
  supabase: SupabaseClient;
  refreshUser: () => Promise<void>;
};

// Create authentication context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Authentication Provider Component
 *
 * Provides authentication context and functionality to child components
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @returns {JSX.Element} Authentication provider component
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const [supabase] = useState(() => supabaseClient());

  // Reset logging out state when navigating to login page
  useEffect(() => {
    if (isLoggingOut && pathname === "/login") {
      setIsLoggingOut(false);
    }
  }, [pathname, isLoggingOut]);

  // Check for existing user session on component mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          await fetchUserProfile(session.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error checking auth session:", error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }

      // Listen for auth changes
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          // Only fetch if user ID changed or we don't have a user yet
          if (!user || user.id !== session.user.id) {
            await fetchUserProfile(session.user);
          }
        } else {
          setUser(null);
          setIsLoading(false);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    };

    initializeAuth();
  }, []);

  const fetchUserProfile = async (
    supabaseUser: SupabaseUser,
  ): Promise<User | null> => {
    try {
      // First try to get profile from 'profiles' table
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", supabaseUser.id)
        .single();

      let userData: User;

      if (profile) {
        userData = {
          id: profile.id,
          name:
            profile.full_name || supabaseUser.email?.split("@")[0] || "User",
          username: profile.username || supabaseUser.email?.split("@")[0],
          email: supabaseUser.email || "",
          role: (profile.role as User["role"]) || "client",
          balance: profile.balance || 0,
          subscription_plan: profile.subscription_plan || "starter",
          subscription_status: profile.subscription_status || "active",
          publisher_type: profile.publisher_type,
        };
      } else {
        // Fallback to metadata if profile doesn't exist yet (e.g. before trigger runs)
        // or if using mock users without running schema
        const meta = supabaseUser.user_metadata;
        userData = {
          id: supabaseUser.id,
          name: meta.full_name || supabaseUser.email?.split("@")[0] || "User",
          username: meta.username || supabaseUser.email?.split("@")[0],
          email: supabaseUser.email || "",
          role: (meta.role as User["role"]) || "client",
          publisher_type: meta.publisherType || undefined,
        };
      }

      setUser(userData);
      return userData;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      // Fallback to minimal user info
      const userData: User = {
        id: supabaseUser.id,
        name: supabaseUser.email?.split("@")[0] || "User",
        username: supabaseUser.email?.split("@")[0],
        email: supabaseUser.email || "",
        role: (supabaseUser.user_metadata?.role as User["role"]) || "client",
        balance: 0,
      };
      setUser(userData);
      return userData;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session?.user) {
      await fetchUserProfile(session.user);
    }
  };

  useEffect(() => {
    if (user?.id) {
      const channel = supabase
        .channel("user-profile-updates")
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "profiles",
            filter: `id=eq.${user.id}`,
          },
          (payload) => {
            console.log("Profile updated via Realtime:", payload);
            refreshUser();
          },
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user?.id, supabase]);

  /**
   * Login function
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Promise<void>}
   */
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // fetchUserProfile will be triggered by onAuthStateChange, but we can also do it here to be sure before redirect
        const userProfile = await fetchUserProfile(data.user);

        // Redirect based on role (need to get it from profile or metadata)
        // We can access user state but it might not be updated yet due to closure
        // So we use the fetched data or metadata
        const role =
          userProfile?.role || data.user.user_metadata?.role || "client";

        switch (role) {
          case "publisher":
            router.push("/publisher/dashboard");
            break;
          case "client":
            router.push("/client/dashboard");
            break;
          case "writer":
            router.push("/writer/dashboard");
            break;
          case "admin":
            router.push("/admin/dashboard");
            break;
          default:
            router.push("/dashboard");
        }
      }
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Registration function
   * @param {RegisterData} data - User registration data
   * @returns {Promise<void>}
   */
  const register = async (data: RegisterData) => {
    setIsLoading(true);
    const { name, email, password, role, ...otherData } = data;

    try {
      console.log("Registering user:", email, role);

      // Get the base URL from environment variable or fallback to window.location.origin
      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
        window.location.origin;

      const { data: authData, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${baseUrl}/auth/callback`,
          data: {
            full_name: name,
            username: name.toLowerCase().replace(/\s+/g, "_"),
            role,
            ...otherData,
          },
        },
      });

      if (error) {
        console.error("Supabase signUp error:", error);
        throw error;
      }

      console.log("Supabase signUp success:", authData);

      // Note: If email confirmation is enabled, data.user might be returned but session null
      // In that case, we should probably tell the user to check their email.
      // For now, we assume auto-confirm or we handle the session if it exists.

      if (authData.session) {
        console.log("Session exists, auto-logging in");
        // Auto-login happened
        await fetchUserProfile(authData.user!);

        switch (role) {
          case "publisher":
            router.push("/publisher/dashboard");
            break;
          case "client":
            router.push("/client/dashboard");
            break;
          case "writer":
            router.push("/writer/dashboard");
            break;
          case "admin":
            router.push("/admin/dashboard");
            break;
          default:
            router.push("/dashboard");
        }
      } else {
        console.log("No session, email confirmation likely required");
        // Email confirmation required
        // Redirect to verification page
        router.push(`/verify-email?email=${encodeURIComponent(email)}`);
      }
    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Logout function
   * Clears user data and redirects to login page
   */
  const logout = async () => {
    try {
      setIsLoggingOut(true);
      // Perform server-side logout first to clear cookies
      await supabase.auth.signOut();

      // Optimistic update - clear user immediately
      setUser(null);

      // Use Next.js router for client-side navigation
      // Followed by router.refresh() to clear the Next.js client-side router cache
      router.push("/login");
      router.refresh();

      // Safety timeout to ensure the loading screen eventually disappears
      // if the router navigation gets stuck or delayed.
      setTimeout(() => {
        setIsLoggingOut(false);
      }, 5000);
    } catch (error) {
      console.error("Logout failed:", error);
      setIsLoggingOut(false);
    }
  };

  /**
   * Request a password reset email
   * @param {string} email - User's email address
   */
  const resetPasswordForEmail = async (email: string) => {
    setIsLoading(true);
    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "") ||
        window.location.origin;

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${baseUrl}/auth/callback?next=/reset-password`,
      });

      if (error) throw error;
    } catch (error) {
      console.error("Reset password request failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Reset user password
   * @param {string} newPassword - New password
   */
  const resetPassword = async (newPassword: string) => {
    setIsLoading(true);
    try {
      // console.log("Checking session before updating password...");
      // const { data: sessionData } = await supabase.auth.getSession();
      // console.log(
      //   "Session status:",
      //   sessionData?.session ? "Valid Session Found" : "No Active Session",
      // );

      // if (!sessionData?.session) {
      //   return {
      //     success: false,
      //     error: new Error(
      //       "No active session found. Your reset link may have expired. Please request a new one.",
      //     ),
      //   };
      // }

      console.log("Calling supabase.auth.updateUser...");

      // DO NOT await here! We want to race this promise against the timeout.
      const {error} = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      return { success: true, error: null };
    } catch (error: any) {
      console.error("Password reset failed:", error);
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate isAuthenticated based on user state
  const isAuthenticated = !!user;

  // Provide authentication context to children
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        register,
        logout,
        resetPasswordForEmail,
        resetPassword,
        isLoggingOut,
        supabase,
        refreshUser,
      }}
    >
      {children}
      <AnimatePresence>
        {isLoggingOut && (
          <LoadingScreen message="Logging out..." fullScreen={true} />
        )}
      </AnimatePresence>
    </AuthContext.Provider>
  );
}

/**
 * Custom hook to use authentication context
 * @returns {AuthContextType} Authentication context
 * @throws {Error} If used outside of AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
