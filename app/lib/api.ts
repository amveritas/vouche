import type { User, Match, Feedback, MatchmakerPoints, Reward } from "@shared/schema";

const API_BASE = "/api";

export const api = {
  // Users
  async getUser(id: string): Promise<User> {
    const res = await fetch(`${API_BASE}/users/${id}`);
    if (!res.ok) throw new Error("Failed to fetch user");
    return res.json();
  },

  async createUser(user: Partial<User>): Promise<User> {
    const res = await fetch(`${API_BASE}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });
    if (!res.ok) throw new Error("Failed to create user");
    return res.json();
  },

  async updateUser(id: string, data: Partial<User>): Promise<User> {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update user");
    return res.json();
  },

  // Matches
  async getMatches(userId: string): Promise<any[]> {
    const res = await fetch(`${API_BASE}/matches?userId=${userId}`);
    if (!res.ok) throw new Error("Failed to fetch matches");
    return res.json();
  },

  async getRecommendedMatches(userId: string): Promise<any[]> {
    const res = await fetch(`${API_BASE}/matches/recommended?userId=${userId}`);
    if (!res.ok) throw new Error("Failed to fetch recommendations");
    return res.json();
  },

  async createMatch(match: Partial<Match>): Promise<Match> {
    const res = await fetch(`${API_BASE}/matches`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(match),
    });
    if (!res.ok) throw new Error("Failed to create match");
    return res.json();
  },

  async updateMatchStatus(id: string, status: string): Promise<Match> {
    const res = await fetch(`${API_BASE}/matches/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error("Failed to update match status");
    return res.json();
  },

  // Feedback
  async hasPendingFeedback(userId: string): Promise<{ hasPending: boolean }> {
    const res = await fetch(`${API_BASE}/feedback/pending?userId=${userId}`);
    if (!res.ok) throw new Error("Failed to check feedback");
    return res.json();
  },

  async createFeedback(feedback: Partial<Feedback>): Promise<Feedback> {
    const res = await fetch(`${API_BASE}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedback),
    });
    if (!res.ok) throw new Error("Failed to create feedback");
    return res.json();
  },

  // Matchmaker
  async getMatchmakerStats(userId: string): Promise<MatchmakerPoints> {
    const res = await fetch(`${API_BASE}/matchmaker/stats/${userId}`);
    if (!res.ok) throw new Error("Failed to fetch stats");
    return res.json();
  },

  async getLeaderboard(limit = 10): Promise<any[]> {
    const res = await fetch(`${API_BASE}/matchmaker/leaderboard?limit=${limit}`);
    if (!res.ok) throw new Error("Failed to fetch leaderboard");
    return res.json();
  },

  // Rewards
  async getRewards(userId: string): Promise<Reward[]> {
    const res = await fetch(`${API_BASE}/rewards?userId=${userId}`);
    if (!res.ok) throw new Error("Failed to fetch rewards");
    return res.json();
  },

  async createReward(reward: Partial<Reward>): Promise<Reward> {
    const res = await fetch(`${API_BASE}/rewards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reward),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Failed to create reward");
    }
    return res.json();
  },

  async redeemReward(id: string): Promise<Reward> {
    const res = await fetch(`${API_BASE}/rewards/${id}/redeem`, {
      method: "PATCH",
    });
    if (!res.ok) throw new Error("Failed to redeem reward");
    return res.json();
  },
};
