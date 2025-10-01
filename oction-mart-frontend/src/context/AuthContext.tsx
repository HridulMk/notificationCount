//src/context/AuthContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { authService, LoginRequest, LoginResponse } from "@/api/services/auth";

interface User {
  id: string | number;
  username: string; // Updated from loginId
  user_type: "buyer" | "seller" | "auctioneer" | "admin";
  first_name?: string;
  email?: string;
  approval_status?: string; // From backend
  profile_pic?: string; // From backend
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  register: (userData: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /* -------------------------
     Initialize Auth on App Load
  ------------------------- */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const storedUser = localStorage.getItem("user");

        if (token && storedUser) {
          try {
            const profile = await authService.getProfile(); // Verify token
            setUser(profile);
          } catch (error) {
            console.warn("Token invalid or expired. Logging out.");
            localStorage.removeItem("authToken");
            localStorage.removeItem("user");
            setUser(null);
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /* -------------------------
     Login
  ------------------------- */
  const login = async (credentials: LoginRequest) => {
    setLoading(true);
    try {
      const response: LoginResponse = await authService.login(credentials);

      localStorage.setItem("authToken", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));

      setUser(response.user);
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------
     Logout
  ------------------------- */
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    }
  };

  /* -------------------------
     Register
  ------------------------- */
  const register = async (userData: any) => {
    setLoading(true);
    try {
      await authService.register(userData);
      // User needs to login after registration
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!user,
        user,
        loading,
        login,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* -------------------------
   Custom Hook
------------------------- */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
