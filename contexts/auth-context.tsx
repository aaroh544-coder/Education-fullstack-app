"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  auth,
  onAuthStateChanged,
  getUserProfile,
  loginUser,
  logoutUser,
  registerUser,
  User,
  UserProfile,
  UserRole,
  isDemoMode,
} from "@/lib/firebase";

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      // In demo mode, check for stored demo user
      const storedUser = typeof window !== 'undefined' ? localStorage.getItem('demoUser') : null;
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser as unknown as User);
        getUserProfile(parsedUser.uid).then(profile => {
          setProfile(profile);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
      return;
    }

    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userProfile = await getUserProfile(user.uid);
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const userCredential = await loginUser(email, password);
      
      if (isDemoMode) {
        // For demo mode, create a demo profile based on email
        const role: UserRole = email.includes("admin") ? "admin" : email.includes("teacher") ? "teacher" : "student";
        const demoProfile: UserProfile = {
          uid: userCredential.user.uid,
          email: email,
          displayName: email.split("@")[0].replace(/[.-]/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
          role,
          createdAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
          updatedAt: { seconds: Date.now() / 1000, nanoseconds: 0 },
        };
        
        if (typeof window !== 'undefined') {
          localStorage.setItem('demoUser', JSON.stringify(userCredential.user));
          localStorage.setItem('demoProfile', JSON.stringify(demoProfile));
        }
        
        setUser(userCredential.user as unknown as User);
        setProfile(demoProfile);
        return;
      }
      
      setUser(userCredential.user as User);
      const userProfile = await getUserProfile(userCredential.user.uid);
      setProfile(userProfile);
    } catch (error) {
      console.error("[v0] Login error:", error);
      throw error;
    }
  };

  const register = async (
    email: string,
    password: string,
    displayName: string,
    role: UserRole
  ) => {
    const userProfile = await registerUser(email, password, displayName, role);
    
    if (isDemoMode) {
      const demoUser = { uid: userProfile.uid, email };
      if (typeof window !== 'undefined') {
        localStorage.setItem('demoUser', JSON.stringify(demoUser));
        localStorage.setItem('demoProfile', JSON.stringify(userProfile));
      }
      setUser(demoUser as unknown as User);
    }
    
    setProfile(userProfile);
  };

  const logout = async () => {
    await logoutUser();
    if (isDemoMode && typeof window !== 'undefined') {
      localStorage.removeItem('demoUser');
      localStorage.removeItem('demoProfile');
    }
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, isDemoMode, login, register, logout }}>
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
