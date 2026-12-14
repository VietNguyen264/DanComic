"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

const USER_SESSION_STORAGE_KEY = "dancomic_user_session";

interface AuthContextType {
  isAdmin: boolean;
  setIsAdmin: (value: boolean) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (value: boolean) => void;
  userName: string | null;
  userEmail: string | null;
  setUserInfo: (userName: string, userEmail: string) => void;
  isLoaded: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Khôi phục phiên đăng nhập khi F5 / mở lại trang
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        // 1. Kiểm tra phiên Admin qua HttpOnly Cookie ở server
        const res = await fetch("/api/auth/me", { credentials: "same-origin" });
        if (res.ok && active) {
          const data = await res.json();
          if (data.isAdmin) {
            setIsAdmin(true);
            setIsLoggedIn(true);
            setUserEmail(data.email || null);
            setUserName("Admin");
            setIsLoaded(true);
            return;
          }
        }
      } catch {
        // Ignore network errors and fallback to regular user session
      }

      // 2. Nếu không phải Admin, kiểm tra phiên User trong localStorage
      if (active) {
        try {
          const savedUser = localStorage.getItem(USER_SESSION_STORAGE_KEY);
          if (savedUser) {
            const parsed = JSON.parse(savedUser);
            if (parsed?.userName && parsed?.userEmail) {
              setIsLoggedIn(true);
              setIsAdmin(false);
              setUserName(parsed.userName);
              setUserEmail(parsed.userEmail);
            }
          }
        } catch {
          localStorage.removeItem(USER_SESSION_STORAGE_KEY);
        } finally {
          setIsLoaded(true);
        }
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const setUserInfo = (name: string, email: string) => {
    setUserName(name);
    setUserEmail(email);
    try {
      localStorage.setItem(
        USER_SESSION_STORAGE_KEY,
        JSON.stringify({ userName: name, userEmail: email })
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
    } catch {
      // Ignore network errors on logout
    }
    try {
      localStorage.removeItem(USER_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setIsAdmin(false);
    setIsLoggedIn(false);
    setUserName(null);
    setUserEmail(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAdmin,
        setIsAdmin,
        isLoggedIn,
        setIsLoggedIn,
        userName,
        userEmail,
        setUserInfo,
        logout,
        isLoaded,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
