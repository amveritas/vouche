// Docs: https://www.instantdb.com/docs/modeling-data

import { i } from "@instantdb/react";

const _schema = i.schema({
  entities: {
    users: i.entity({
      name: i.string().optional(),
      email: i.string().optional(),
      bio: i.string().optional(),
      relationshipGoal: i.string().optional(),
      photos: i.string().optional(), // JSON stringified array
      interests: i.string().optional(), // JSON stringified array
      invitedBy: i.string().optional(),
      inviteCode: i.string().optional(),
      isVerified: i.boolean().optional(),
      emailVerified: i.boolean().optional(),
      photoVerified: i.boolean().optional(),
      verificationCode: i.string().optional(),
      verificationAttempts: i.number().optional(),
      verificationCodeExpiresAt: i.number().optional(),
      createdAt: i.number().optional(),
    }),
    
    matches: i.entity({
      user1Id: i.string(),
      user2Id: i.string(),
      suggestedBy: i.string(),
      vouchNote: i.string(),
      status: i.string(),
      createdAt: i.number(),
      acceptedAt: i.number(),
    }),
    
    feedback: i.entity({
      matchId: i.string(),
      fromUserId: i.string(),
      rating: i.number(),
      vibe: i.string(),
      secondDate: i.boolean(),
      notes: i.string(),
      createdAt: i.number(),
    }),
    
    matchmakerPoints: i.entity({
      userId: i.string(),
      totalPoints: i.number(),
      successfulMatches: i.number(),
      totalSuggestions: i.number(),
    }),
    
    rewards: i.entity({
      userId: i.string(),
      rewardType: i.string(),
      pointsCost: i.number(),
      redeemed: i.boolean(),
      redeemedAt: i.number(),
      createdAt: i.number(),
    }),
  },
  links: {},
  rooms: {},
});

// This helps Typescript display nicer intellisense
type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
