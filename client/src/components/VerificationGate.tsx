import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { useUser } from "@/lib/UserContext";
import Verify from "@/pages/Verify";
import { useEffect } from "react";
import Home from "@/pages/Home";
import Layout from "@/components/layout/Layout";
import { Switch, Route } from "wouter";
import Feedback from "@/pages/Feedback";
import Leaderboard from "@/pages/Leaderboard";
import Profile from "@/pages/Profile";

export default function VerificationGate() {
  const { userId } = useUser();
  const [location, setLocation] = useLocation();

  const { data: user, isLoading } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => api.getUser(userId),
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  if (!user?.isVerified && location !== "/verify") {
    return <Verify />;
  }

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
