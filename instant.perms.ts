// Docs: https://www.instantdb.com/docs/permissions

import type { InstantRules } from "@instantdb/react";

const rules = {
  // Users can view all users (for matching), but only update their own
  users: {
    allow: {
      view: "true", // Anyone can view users (needed for matching)
      create: "auth.id != null", // Only authenticated users can create
      update: "auth.id == id", // Users can only update their own profile
    },
  },
  // Users can view matches they're involved in, create matches, and update their own matches
  matches: {
    allow: {
      view: "auth.id == user1Id || auth.id == user2Id || auth.id == suggestedBy", // Can view if involved
      create: "auth.id != null", // Authenticated users can create matches
      update: "auth.id == user1Id || auth.id == user2Id", // Can update if you're one of the matched users
    },
  },
  // Users can view feedback for their matches, create feedback, and update their own feedback
  feedback: {
    allow: {
      view: "auth.id == fromUserId", // Can view your own feedback
      create: "auth.id == fromUserId", // Can only create feedback as yourself
      update: "auth.id == fromUserId", // Can only update your own feedback
    },
  },
  // Users can view all matchmaker points (for leaderboard), but only update their own
  matchmakerPoints: {
    allow: {
      view: "true", // Anyone can view (for leaderboard)
      create: "auth.id != null", // Authenticated users can create
      update: "auth.id == userId", // Users can only update their own points
    },
  },
  // Users can view their own rewards, create rewards, and update their own rewards
  rewards: {
    allow: {
      view: "auth.id == userId", // Can only view your own rewards
      create: "auth.id == userId", // Can only create rewards for yourself
      update: "auth.id == userId", // Can only update your own rewards
    },
  },
} satisfies InstantRules;

export default rules;
