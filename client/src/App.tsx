import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Layout from "@/components/layout/Layout";
import Home from "@/pages/Home";
import Feedback from "@/pages/Feedback";
import Leaderboard from "@/pages/Leaderboard";
import Profile from "@/pages/Profile";
import Verify from "@/pages/Verify";
import { UserProvider } from "@/lib/UserContext";
import VerificationGate from "@/components/VerificationGate";

function Router() {
  return (
    <Switch>
      <Route path="/verify" component={Verify} />
      <Route component={VerificationGate} />
    </Switch>
  );
}

function ProtectedRouter() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/feedback" component={Feedback} />
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <TooltipProvider>
          <Toaster />
          <VerificationGate />
        </TooltipProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}

export default App;