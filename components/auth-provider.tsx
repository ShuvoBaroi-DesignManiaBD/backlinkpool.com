/**
 * Authentication Provider Component
 *
 * This component provides authentication context and functionality to the entire application.
 * It handles:
 * - User authentication state management
 * - Login/logout functionality
 * - User registration
 * - Role-based routing
 * - Session persistence using cookies
 *
 * @file components/auth-provider.tsx
 * @author Backlink Market
 */

"use client";

import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

/**
 * User type definition
 * @typedef {Object} User
 * @property {string} id - Unique user identifier
 * @property {string} name - User's display name
 * @property {string} username - User's username (derived from name)
 * @property {string} email - User's email address
 * @property {string} role - User's role (publisher, client, writer, or admin)
 */
type User = {
  id: string;
  name: string;
  username?: string; // Optional username property
  email: string;
  role: "publisher" | "client" | "writer" | "admin";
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
  isAuthenticated: boolean; // Added isAuthenticated property
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    role: string
  ) => Promise<void>;
  logout: () => void;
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
  const router = useRouter();

  // Check for existing user session on component mount
  useEffect(() => {
    const storedUser = Cookies.get("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing user data:", error);
        Cookies.remove("user");
      }
    }
    setIsLoading(false);
  }, []);

  /**
   * Login function
   * @param {string} email - User's email address
   * @param {string} _password - User's password (currently mocked)
   * @returns {Promise<void>}
   */
  const login = async (email: string, _password: string) => {
    setIsLoading(true);
    try {
      // Mock API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock user data based on email
      const userData: User = {
        id: "user-1",
        name: email.split("@")[0],
        username: email.split("@")[0], // Add username property
        email,
        role: email.includes("publisher")
          ? "publisher"
          : email.includes("writer")
          ? "writer"
          : email.includes("admin")
          ? "admin"
          : "client",
      };

      setUser(userData);
      Cookies.set("user", JSON.stringify(userData), { expires: 7 }); // 7-day session

      // Redirect based on user role
      switch (userData.role) {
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
   * @param {string} name - User's name
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @param {string} role - User's role
   * @returns {Promise<void>}
   */
  const register = async (
    name: string,
    email: string,
    password: string,
    role: string
  ) => {
    setIsLoading(true);
    try {
      // Mock API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock user data
      const userData: User = {
        id: "user-1",
        name,
        username: name.toLowerCase().replace(/\s+/g, "_"), // Add username property
        email,
        role: role as User["role"],
      };

      setUser(userData);
      Cookies.set("user", JSON.stringify(userData), { expires: 7 });

      // Redirect based on role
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
   * Clears user data and redirects to home page
   */
  const logout = () => {
    setUser(null);
    Cookies.remove("user");
    router.push("/");
  };

  // Calculate isAuthenticated based on user state
  const isAuthenticated = !!user;

  // Provide authentication context to children
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated, // Include isAuthenticated in context
        login,
        register,
        logout,
      }}
    >
      {children}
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
