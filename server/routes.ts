import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertMatchSchema, insertFeedbackSchema, insertRewardSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const validation = insertUserSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: fromZodError(validation.error).message });
      }
      
      const user = await storage.createUser(validation.data);
      res.status(201).json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const validation = insertUserSchema.partial().safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: fromZodError(validation.error).message });
      }
      
      const user = await storage.updateUser(req.params.id, validation.data);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  // Recommended matches based on friend network
  app.get("/api/matches/recommended", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      const recommendations = await storage.getRecommendedMatches(userId);
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  // Match routes
  app.get("/api/matches", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const matches = await storage.getMatchesForUser(userId);
      
      // Enrich matches with user details
      const enrichedMatches = await Promise.all(
        matches.map(async (match) => {
          const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id;
          const otherUser = await storage.getUser(otherUserId);
          const matchmaker = await storage.getUser(match.suggestedBy);
          
          return {
            ...match,
            otherUser,
            matchmaker,
          };
        })
      );
      
      res.json(enrichedMatches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  app.post("/api/matches", async (req, res) => {
    try {
      const validation = insertMatchSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: fromZodError(validation.error).message });
      }
      
      const match = await storage.createMatch(validation.data);
      res.status(201).json(match);
    } catch (error) {
      res.status(500).json({ error: "Failed to create match" });
    }
  });

  app.patch("/api/matches/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: "status is required" });
      }
      
      const acceptedAt = status === 'accepted' ? new Date() : undefined;
      const match = await storage.updateMatchStatus(req.params.id, status, acceptedAt);
      
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }
      
      res.json(match);
    } catch (error) {
      res.status(500).json({ error: "Failed to update match status" });
    }
  });

  // Feedback routes
  app.get("/api/feedback/pending", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const hasPending = await storage.hasPendingFeedback(userId);
      res.json({ hasPending });
    } catch (error) {
      res.status(500).json({ error: "Failed to check pending feedback" });
    }
  });

  app.post("/api/feedback", async (req, res) => {
    try {
      const validation = insertFeedbackSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: fromZodError(validation.error).message });
      }
      
      const feedback = await storage.createFeedback(validation.data);
      res.status(201).json(feedback);
    } catch (error) {
      res.status(500).json({ error: "Failed to create feedback" });
    }
  });

  // Matchmaker points routes
  app.get("/api/matchmaker/stats/:userId", async (req, res) => {
    try {
      const stats = await storage.getMatchmakerPoints(req.params.userId);
      if (!stats) {
        return res.status(404).json({ error: "Stats not found" });
      }
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/matchmaker/leaderboard", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const leaderboard = await storage.getTopMatchmakers(limit);
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // Rewards routes
  app.get("/api/rewards", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }
      
      const rewards = await storage.getRewardsForUser(userId);
      res.json(rewards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rewards" });
    }
  });

  app.post("/api/rewards", async (req, res) => {
    try {
      const validation = insertRewardSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: fromZodError(validation.error).message });
      }
      
      // Check if user has enough points
      const points = await storage.getMatchmakerPoints(validation.data.userId);
      if (!points || points.totalPoints < validation.data.pointsCost) {
        return res.status(400).json({ error: "Insufficient points" });
      }
      
      const reward = await storage.createReward(validation.data);
      res.status(201).json(reward);
    } catch (error) {
      res.status(500).json({ error: "Failed to create reward" });
    }
  });

  app.patch("/api/rewards/:id/redeem", async (req, res) => {
    try {
      const reward = await storage.redeemReward(req.params.id);
      if (!reward) {
        return res.status(404).json({ error: "Reward not found" });
      }
      res.json(reward);
    } catch (error) {
      res.status(500).json({ error: "Failed to redeem reward" });
    }
  });

  // Verification routes
  app.post("/api/auth/send-code", async (req, res) => {
    try {
      const { userId, email } = req.body;
      if (!userId || !email) {
        return res.status(400).json({ error: "userId and email are required" });
      }

      const code = await storage.sendVerificationCode(userId, email);
      res.json({ code, message: "Verification code sent (check console in demo mode)" });
    } catch (error) {
      res.status(500).json({ error: "Failed to send verification code" });
    }
  });

  app.post("/api/auth/verify-email", async (req, res) => {
    try {
      const { userId, code } = req.body;
      if (!userId || !code) {
        return res.status(400).json({ error: "userId and code are required" });
      }

      const verified = await storage.verifyEmail(userId, code);
      if (!verified) {
        return res.status(400).json({ error: "Invalid or expired code" });
      }

      res.json({ message: "Email verified successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to verify email" });
    }
  });

  app.post("/api/auth/verify-photo", async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      await storage.markPhotoVerified(userId);
      await storage.markUserVerified(userId);
      res.json({ message: "Photos verified" });
    } catch (error) {
      res.status(500).json({ error: "Failed to verify photos" });
    }
  });

  return httpServer;
}
