import { 
  type User, 
  type InsertUser,
  type Match,
  type InsertMatch,
  type Feedback,
  type InsertFeedback,
  type MatchmakerPoints,
  type Reward,
  type InsertReward,
  users,
  matches,
  feedback,
  matchmakerPoints,
  rewards,
} from "@shared/schema";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import pg from "pg";
const { Pool } = pg;
import { eq, desc, and, or } from "drizzle-orm";
import { randomUUID } from "crypto";

// Only initialize database if DATABASE_URL is provided (for backward compatibility)
// Since we're using InstantDB on the client, this is optional
let sql: any = null;
let db: any = null;

// In-memory database for development when DATABASE_URL is not set
const inMemoryDb: {
  users: Map<string, any>;
  matches: Map<string, any>;
  feedback: Map<string, any>;
  matchmakerPoints: Map<string, any>;
  rewards: Map<string, any>;
} = {
  users: new Map(),
  matches: new Map(),
  feedback: new Map(),
  matchmakerPoints: new Map(),
  rewards: new Map(),
};

let isInMemoryDb = false;

if (process.env.DATABASE_URL) {
  try {
    const connectionString = process.env.DATABASE_URL;
    
    // Check if it's Supabase (use pg client) or Neon (use neon client)
    if (connectionString.includes('supabase')) {
      // Use pg client for Supabase
      const pool = new Pool({
        connectionString: connectionString,
        ssl: {
          rejectUnauthorized: false, // Required for Supabase
        },
      });
      db = drizzlePg(pool);
      isInMemoryDb = false;
      console.log("✅ Connected to PostgreSQL database (Supabase)");
    } else {
      // Use neon client for Neon databases
      sql = neon(connectionString, {
        fetchConnectionCache: true,
      });
      db = drizzleNeon(sql);
      isInMemoryDb = false;
      console.log("✅ Connected to PostgreSQL database (Neon)");
    }
  } catch (error: any) {
    console.error("❌ Database connection failed:", error?.message || error);
    console.warn("Falling back to in-memory database");
    db = createInMemoryDb();
    isInMemoryDb = true;
  }
} else {
  console.log("No DATABASE_URL set - using in-memory database for API routes");
  db = createInMemoryDb();
  isInMemoryDb = true;
}

function createInMemoryDb() {
  return {
    select: () => ({
      from: (table: any) => ({
        where: (condition: any) => {
          const tableName = getTableName(table);
          const allItems = Array.from(inMemoryDb[tableName as keyof typeof inMemoryDb].values());
          
          // Handle where clause - check if it's an eq() call
          let filteredItems = allItems;
          if (condition && typeof condition === 'function') {
            // For drizzle's eq() function, we need to extract the field and value
            // This is a simplified version - in real drizzle, eq() returns a SQL condition
            // For in-memory, we'll filter manually
            filteredItems = allItems;
          }
          
          return {
            limit: (limit: number) => {
              return Promise.resolve(filteredItems.slice(0, limit || filteredItems.length));
            },
          };
        },
      }),
    }),
    insert: (table: any) => ({
      values: (data: any | any[]) => ({
        returning: () => {
          const tableName = getTableName(table);
          const items = Array.isArray(data) ? data : [data];
          const inserted = items.map((item) => {
            const id = item.id || randomUUID();
            const fullItem = { 
              ...item, 
              id, 
              createdAt: item.createdAt || new Date(),
              // Ensure arrays are properly handled
              photos: item.photos || [],
              interests: item.interests || [],
            };
            inMemoryDb[tableName as keyof typeof inMemoryDb].set(id, fullItem);
            return fullItem;
          });
          return Promise.resolve(inserted);
        },
      }),
    }),
    update: (table: any) => ({
      set: (data: any) => ({
        where: (condition: any) => {
          const tableName = getTableName(table);
          const tableMap = inMemoryDb[tableName as keyof typeof inMemoryDb];
          
          // Try to extract ID from condition if possible
          // This is a simplified version - in real drizzle, we'd parse the SQL condition
          return {
            returning: () => {
              // For now, update all items (can be improved to filter by condition)
              const items = Array.from(tableMap.values());
              if (items.length > 0) {
                // If we can extract an ID from the condition, update that specific item
                // Otherwise update the first item (simplified)
                const itemToUpdate = items[0];
                const updated = { ...itemToUpdate, ...data };
                tableMap.set(updated.id, updated);
                return Promise.resolve([updated]);
              }
              return Promise.resolve([]);
            },
          };
        },
      }),
    }),
  };
}

function getTableName(table: any): string {
  if (table === users) return 'users';
  if (table === matches) return 'matches';
  if (table === feedback) return 'feedback';
  if (table === matchmakerPoints) return 'matchmakerPoints';
  if (table === rewards) return 'rewards';
  return 'users'; // default
}

function generateVerificationCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  
  // Verification
  sendVerificationCode(userId: string, email: string): Promise<string>;
  verifyEmail(userId: string, code: string): Promise<boolean>;
  markPhotoVerified(userId: string): Promise<void>;
  markUserVerified(userId: string): Promise<void>;

  // Matches
  getMatchesForUser(userId: string): Promise<Match[]>;
  getMatch(id: string): Promise<Match | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatchStatus(id: string, status: string, acceptedAt?: Date): Promise<Match | undefined>;

  // Feedback
  getFeedbackForMatch(matchId: string, userId: string): Promise<Feedback | undefined>;
  createFeedback(feedbackData: InsertFeedback): Promise<Feedback>;
  hasPendingFeedback(userId: string): Promise<boolean>;

  // Matchmaker Points
  getMatchmakerPoints(userId: string): Promise<MatchmakerPoints | undefined>;
  updateMatchmakerPoints(userId: string, points: number, incrementMatches?: boolean): Promise<void>;
  getTopMatchmakers(limit: number): Promise<(MatchmakerPoints & { user: User })[]>;

  // Rewards
  getRewardsForUser(userId: string): Promise<Reward[]>;
  createReward(reward: InsertReward): Promise<Reward>;
  redeemReward(id: string): Promise<Reward | undefined>;
}

// isInMemoryDb flag is set above

export class DbStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    if (isInMemoryDb) {
      // Direct access to in-memory database
      return inMemoryDb.users.get(id);
    }
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    if (isInMemoryDb) {
      // Direct access to in-memory database
      const allUsers = Array.from(inMemoryDb.users.values());
      return allUsers.find((u: any) => u.email === email);
    }
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    if (isInMemoryDb) {
      // Direct access to in-memory database
      const id = randomUUID();
      const newUser: any = {
        id,
        name: user.name,
        email: user.email,
        bio: user.bio || '',
        relationshipGoal: user.relationshipGoal,
        photos: user.photos || [],
        interests: user.interests || [],
        invitedBy: user.invitedBy || null,
        inviteCode: user.inviteCode || null,
        isVerified: false,
        emailVerified: false,
        photoVerified: false,
        verificationCode: null,
        verificationAttempts: 0,
        verificationCodeExpiresAt: null,
        createdAt: new Date(),
      };
      inMemoryDb.users.set(id, newUser);
      
      // Initialize matchmaker points
      const pointsId = randomUUID();
      inMemoryDb.matchmakerPoints.set(pointsId, {
        id: pointsId,
        userId: id,
        totalPoints: 0,
        successfulMatches: 0,
        totalSuggestions: 0,
      });
      
      return newUser;
    }
    
    const result = await db.insert(users).values(user).returning();
    
    // Initialize matchmaker points for new user
    await db.insert(matchmakerPoints).values({
      userId: result[0].id,
      totalPoints: 0,
      successfulMatches: 0,
      totalSuggestions: 0,
    });
    
    return result[0];
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    if (isInMemoryDb) {
      // Direct access to in-memory database
      const user = inMemoryDb.users.get(id);
      if (!user) return undefined;
      const updated = { ...user, ...data };
      inMemoryDb.users.set(id, updated);
      return updated;
    }
    const result = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return result[0];
  }

  // Verification
  async sendVerificationCode(userId: string, email: string): Promise<string> {
    const code = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    if (isInMemoryDb) {
      // Direct access to in-memory database
      const user = inMemoryDb.users.get(userId);
      if (user) {
        const updated = {
          ...user,
          verificationCode: code,
          verificationCodeExpiresAt: expiresAt,
          verificationAttempts: 0,
        };
        inMemoryDb.users.set(userId, updated);
      }
    } else {
      await db.update(users).set({
        verificationCode: code,
        verificationCodeExpiresAt: expiresAt,
        verificationAttempts: 0,
      }).where(eq(users.id, userId));
    }
    
    console.log(`[Demo Mode] Verification code for ${email}: ${code}`);
    return code;
  }

  async verifyEmail(userId: string, code: string): Promise<boolean> {
    const user = await this.getUser(userId);
    if (!user) return false;

    // Check if code is valid
    if (user.verificationCode !== code) {
      // Increment attempts
      await db.update(users).set({
        verificationAttempts: (user.verificationAttempts || 0) + 1,
      }).where(eq(users.id, userId));
      return false;
    }

    // Check if code expired
    if (user.verificationCodeExpiresAt && user.verificationCodeExpiresAt < new Date()) {
      return false;
    }

    // Mark as verified
    await db.update(users).set({
      emailVerified: true,
      verificationCode: null,
      verificationCodeExpiresAt: null,
      verificationAttempts: 0,
    }).where(eq(users.id, userId));

    return true;
  }

  async markPhotoVerified(userId: string): Promise<void> {
    await db.update(users).set({
      photoVerified: true,
    }).where(eq(users.id, userId));
  }

  async markUserVerified(userId: string): Promise<void> {
    const user = await this.getUser(userId);
    if (user && user.emailVerified && user.photoVerified) {
      await db.update(users).set({
        isVerified: true,
      }).where(eq(users.id, userId));
    }
  }

  // Matches
  async getMatchesForUser(userId: string): Promise<Match[]> {
    const result = await db.select().from(matches)
      .where(
        or(
          eq(matches.user1Id, userId),
          eq(matches.user2Id, userId)
        )
      )
      .orderBy(desc(matches.createdAt));
    return result;
  }

  async getMatch(id: string): Promise<Match | undefined> {
    const result = await db.select().from(matches).where(eq(matches.id, id)).limit(1);
    return result[0];
  }

  async createMatch(match: InsertMatch): Promise<Match> {
    const result = await db.insert(matches).values(match).returning();
    
    // Increment suggestion count for matchmaker
    const matchmaker = await db.select().from(matchmakerPoints)
      .where(eq(matchmakerPoints.userId, match.suggestedBy))
      .limit(1);
    
    if (matchmaker[0]) {
      await db.update(matchmakerPoints)
        .set({
          totalSuggestions: matchmaker[0].totalSuggestions + 1,
          totalPoints: matchmaker[0].totalPoints + 25, // Base points for suggestion
        })
        .where(eq(matchmakerPoints.userId, match.suggestedBy));
    }
    
    return result[0];
  }

  async updateMatchStatus(id: string, status: string, acceptedAt?: Date): Promise<Match | undefined> {
    const updateData: any = { status };
    if (acceptedAt) {
      updateData.acceptedAt = acceptedAt;
    }
    
    const result = await db.update(matches).set(updateData).where(eq(matches.id, id)).returning();
    
    // Award points if match accepted
    if (status === 'accepted' && result[0]) {
      const match = result[0];
      const matchmaker = await db.select().from(matchmakerPoints)
        .where(eq(matchmakerPoints.userId, match.suggestedBy))
        .limit(1);
      
      if (matchmaker[0]) {
        await db.update(matchmakerPoints)
          .set({
            totalPoints: matchmaker[0].totalPoints + 50, // Bonus for accepted match
          })
          .where(eq(matchmakerPoints.userId, match.suggestedBy));
      }
    }
    
    return result[0];
  }

  // Feedback
  async getFeedbackForMatch(matchId: string, userId: string): Promise<Feedback | undefined> {
    const result = await db.select().from(feedback)
      .where(
        and(
          eq(feedback.matchId, matchId),
          eq(feedback.fromUserId, userId)
        )
      )
      .limit(1);
    return result[0];
  }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const result = await db.insert(feedback).values(feedbackData).returning();
    
    // Award points to matchmaker for completed date
    const match = await this.getMatch(feedbackData.matchId);
    if (match) {
      const matchmaker = await db.select().from(matchmakerPoints)
        .where(eq(matchmakerPoints.userId, match.suggestedBy))
        .limit(1);
      
      if (matchmaker[0]) {
        let bonusPoints = 100; // Base points for completed date
        
        // Extra points for positive feedback
        if (feedbackData.rating >= 4) {
          bonusPoints += 50;
        }
        if (feedbackData.secondDate) {
          bonusPoints += 100;
        }
        
        await db.update(matchmakerPoints)
          .set({
            totalPoints: matchmaker[0].totalPoints + bonusPoints,
            successfulMatches: matchmaker[0].successfulMatches + 1,
          })
          .where(eq(matchmakerPoints.userId, match.suggestedBy));
      }
    }
    
    return result[0];
  }

  async hasPendingFeedback(userId: string): Promise<boolean> {
    // Check if user has completed matches without feedback
    const userMatches = await db.select().from(matches)
      .where(
        and(
          or(
            eq(matches.user1Id, userId),
            eq(matches.user2Id, userId)
          ),
          eq(matches.status, 'date_completed')
        )
      );
    
    for (const match of userMatches) {
      const existingFeedback = await this.getFeedbackForMatch(match.id, userId);
      if (!existingFeedback) {
        return true;
      }
    }
    
    return false;
  }

  // Matchmaker Points
  async getMatchmakerPoints(userId: string): Promise<MatchmakerPoints | undefined> {
    const result = await db.select().from(matchmakerPoints)
      .where(eq(matchmakerPoints.userId, userId))
      .limit(1);
    return result[0];
  }

  async updateMatchmakerPoints(userId: string, points: number, incrementMatches = false): Promise<void> {
    const current = await this.getMatchmakerPoints(userId);
    if (current) {
      const updateData: any = {
        totalPoints: current.totalPoints + points,
      };
      if (incrementMatches) {
        updateData.successfulMatches = current.successfulMatches + 1;
      }
      await db.update(matchmakerPoints).set(updateData).where(eq(matchmakerPoints.userId, userId));
    }
  }

  async getTopMatchmakers(limit: number): Promise<(MatchmakerPoints & { user: User })[]> {
    const result = await db.select()
      .from(matchmakerPoints)
      .innerJoin(users, eq(matchmakerPoints.userId, users.id))
      .orderBy(desc(matchmakerPoints.totalPoints))
      .limit(limit);
    
    return result.map(r => ({
      ...r.matchmaker_points,
      user: r.users,
    }));
  }

  // Friend Network Recommendations
  async getRecommendedMatches(userId: string): Promise<any[]> {
    const userList = await db.select().from(users);
    const currentUser = await this.getUser(userId);
    
    if (!currentUser) return [];

    const suggestedMatches = await db.select().from(matches)
      .where(
        or(
          eq(matches.user1Id, userId),
          eq(matches.user2Id, userId)
        )
      );

    const suggestedUserIds = new Set(
      suggestedMatches.map(m => m.user1Id === userId ? m.user2Id : m.user1Id)
    );

    const recommendations: any[] = [];
    
    for (const potentialMatch of userList) {
      if (potentialMatch.id === userId || suggestedUserIds.has(potentialMatch.id)) continue;
      if (!potentialMatch.isVerified) continue; // Only recommend verified users

      const matchesForCurrent = await db.select().from(matches)
        .where(
          or(
            eq(matches.user1Id, userId),
            eq(matches.user2Id, userId)
          )
        );

      const matchesForPotential = await db.select().from(matches)
        .where(
          or(
            eq(matches.user1Id, potentialMatch.id),
            eq(matches.user2Id, potentialMatch.id)
          )
        );

      const currentMatchmakers = new Set(
        matchesForCurrent.map(m => m.suggestedBy)
      );
      
      const potentialMatchmakers = matchesForPotential.map(m => m.suggestedBy);
      const mutualFriends = potentialMatchmakers.filter(mm => currentMatchmakers.has(mm));

      if (mutualFriends.length > 0) {
        const mutualFriendUsers = await Promise.all(
          mutualFriends.map(id => this.getUser(id))
        );

        recommendations.push({
          user: potentialMatch,
          mutualFriends: mutualFriendUsers.filter(u => u !== undefined),
          mutualFriendCount: mutualFriends.length,
          matchedBy: matchesForCurrent.find(m => m.suggestedBy === mutualFriends[0]),
        });
      }
    }

    return recommendations.sort((a, b) => b.mutualFriendCount - a.mutualFriendCount);
  }

  // Rewards
  async getRewardsForUser(userId: string): Promise<Reward[]> {
    const result = await db.select().from(rewards)
      .where(eq(rewards.userId, userId))
      .orderBy(desc(rewards.createdAt));
    return result;
  }

  async createReward(reward: InsertReward): Promise<Reward> {
    const result = await db.insert(rewards).values(reward).returning();
    
    // Deduct points from user
    const points = await this.getMatchmakerPoints(reward.userId);
    if (points) {
      await db.update(matchmakerPoints)
        .set({ totalPoints: points.totalPoints - reward.pointsCost })
        .where(eq(matchmakerPoints.userId, reward.userId));
    }
    
    return result[0];
  }

  async redeemReward(id: string): Promise<Reward | undefined> {
    const result = await db.update(rewards)
      .set({ redeemed: true, redeemedAt: new Date() })
      .where(eq(rewards.id, id))
      .returning();
    return result[0];
  }
}

export const storage = new DbStorage();
