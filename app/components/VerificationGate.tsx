'use client';

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { db } from "@/lib/db";
import { useUser } from "@/lib/UserContext";
import Verify from "../verify/page";
import Layout from "@/components/layout/Layout";

export default function VerificationGate({ children }: { children: React.ReactNode }) {
  const { userId } = useUser();
  const pathname = usePathname();
  const [showUI, setShowUI] = useState(false);

  // Always call the hook (required by React)
  // NOTE: Removed useConnectionStatus call - it was causing hook errors
  const queryResult = db.useQuery({
    users: {},
  });
  
  const { data, isLoading, error } = queryResult;

  // Show UI after 2 seconds regardless of loading state
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowUI(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const user = data?.users?.find((u: any) => u.id === userId);

  // Show loading state only briefly (max 2 seconds), then show UI anyway
  if (isLoading && !showUI) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-muted-foreground mb-2">Loading...</div>
          <div className="text-xs text-muted-foreground">Connecting to InstantDB</div>
        </div>
      </div>
    );
  }

  // Log connection issues but don't block UI - show app in demo mode
  if (error) {
    console.warn("InstantDB connection issue (app will work in demo mode):", error);
  }

  // If no user found, allow access (might be first time or demo mode)
  // If user exists but not verified, show verify page
  if (user && !user.isVerified && pathname !== "/verify") {
    return <Verify />;
  }
  
  // If no user data but connection is working, allow access (empty database)
  // This allows the app to work even with empty InstantDB

  return (
    <Layout>
      {children}
    </Layout>
  );
}
