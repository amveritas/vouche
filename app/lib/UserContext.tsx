'use client';

import { createContext, useContext, ReactNode } from "react";
import { db } from "./db";

interface UserContextType {
  userId: string | null;
  user: any;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const { user, isLoading } = db.useAuth();
  const userId = user?.id || null;

  return (
    <UserContext.Provider value={{ userId, user, isLoading }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within UserProvider");
  }
  return context;
}
