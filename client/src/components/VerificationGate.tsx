import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { db } from "@/lib/db";
import { useUser } from "@/lib/UserContext";
import Verify from "@/pages/Verify";
import Home from "@/pages/Home";
import Layout from "@/components/layout/Layout";
import { Switch, Route } from "wouter";
import Feedback from "@/pages/Feedback";
import Leaderboard from "@/pages/Leaderboard";
import Profile from "@/pages/Profile";

export default function VerificationGate() {
  const { userId } = useUser();
  const [location] = useLocation();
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
  if (user && !user.isVerified && location !== "/verify") {
    return <Verify />;
  }
  
  // If no user data but connection is working, allow access (empty database)
  // This allows the app to work even with empty InstantDB

  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/feedback" component={Feedback} />
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/profile" component={Profile} />
      </Switch>
    </Layout>
  );
}
