import { storage } from "./storage";

async function seed() {
  console.log("Seeding database...");

  // Create users
  const alex = await storage.createUser({
    name: "Alex",
    email: "alex@example.com",
    bio: "Just looking for something real.",
    relationshipGoal: "long_term",
    photos: ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop"],
    inviteCode: "ALEX2024",
  });

  const sarah = await storage.createUser({
    name: "Sarah",
    email: "sarah@example.com",
    bio: "Coffee snob, gallery hopper, and aspiring ceramicist.",
    relationshipGoal: "long_term",
    photos: ["https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop"],
    invitedBy: alex.id,
  });

  const david = await storage.createUser({
    name: "David",
    email: "david@example.com",
    bio: "Building things by day, exploring nature by weekend.",
    relationshipGoal: "marriage",
    photos: ["https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop"],
    invitedBy: alex.id,
  });

  const jordan = await storage.createUser({
    name: "Jordan",
    email: "jordan@example.com",
    bio: "The ultimate matchmaker. I know people.",
    relationshipGoal: "friends",
    photos: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop"],
  });

  const emily = await storage.createUser({
    name: "Emily",
    email: "emily@example.com",
    bio: "Love bringing people together!",
    relationshipGoal: "long_term",
    photos: ["https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop"],
  });

  // Create matches
  await storage.createMatch({
    user1Id: alex.id,
    user2Id: sarah.id,
    suggestedBy: jordan.id,
    vouchNote: "Sarah has the same weird sense of humor as you. Plus she's obsessed with mid-century furniture.",
    status: "pending",
  });

  await storage.createMatch({
    user1Id: alex.id,
    user2Id: david.id,
    suggestedBy: emily.id,
    vouchNote: "David is the most thoughtful guy I know. You both love hiking and architecture, it's a no-brainer.",
    status: "pending",
  });

  console.log("Database seeded successfully!");
  console.log(`Created users: ${alex.id}, ${sarah.id}, ${david.id}, ${jordan.id}, ${emily.id}`);
  console.log(`Alex's ID (use this for testing): ${alex.id}`);
}

seed().catch(console.error);
