'use client';

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Quote, Heart, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/db";
import { useUser } from "@/lib/UserContext";
import VerificationGate from "@/components/VerificationGate";

export default function HomePage() {
  return (
    <VerificationGate>
      <HomeContent />
    </VerificationGate>
  );
}

function HomeContent() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { toast } = useToast();
  const { userId } = useUser();

  // Get all data needed - InstantDB will sync automatically
  const { data, isLoading } = db.useQuery({
    users: {},
    matches: {},
  });

  // Filter in JavaScript
  const currentUser = (data?.users || []).find((u: any) => u.id === userId);
  const allUsers = data?.users || [];
  const allMatches = data?.matches || [];
  
  // Get matches for current user
  const myMatches = allMatches.filter(
    (m: any) => m.user1Id === userId || m.user2Id === userId
  );

  // Process matches with user details
  const matches = useMemo(() => {
    if (!myMatches || !allUsers) return [];
    return myMatches.map((match: any) => {
      const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id;
      const otherUser = allUsers.find((u: any) => u.id === otherUserId);
      const matchmaker = allUsers.find((u: any) => u.id === match.suggestedBy);
      return {
        id: match.id,
        user1Id: match.user1Id,
        user2Id: match.user2Id,
        suggestedBy: match.suggestedBy,
        vouchNote: match.vouchNote,
        status: match.status,
        createdAt: match.createdAt,
        acceptedAt: match.acceptedAt,
        otherUser,
        matchmaker,
      };
    });
  }, [myMatches, allUsers, userId]);

  // Calculate recommended matches based on mutual friends
  const recommendedMatches = useMemo(() => {
    if (!allUsers || !allMatches) return [];
    
    // Get matches for current user
    const currentUserMatches = myMatches;
    
    // Get suggested user IDs (already matched)
    const suggestedUserIds = new Set(
      currentUserMatches.map((m: any) =>
        m.user1Id === userId ? m.user2Id : m.user1Id
      )
    );
    
    // Get matchmakers for current user
    const currentMatchmakers = new Set(
      currentUserMatches.map((m: any) => m.suggestedBy)
    );
    
    const recommendations: any[] = [];
    
    for (const potentialMatch of allUsers) {
      if (potentialMatch.id === userId || suggestedUserIds.has(potentialMatch.id)) continue;
      if (!potentialMatch.isVerified) continue;
      
      // Get matches for potential match
      const potentialMatches = allMatches.filter(
        (m: any) => m.user1Id === potentialMatch.id || m.user2Id === potentialMatch.id
      );
      
      // Find mutual matchmakers (friends)
      const potentialMatchmakers = potentialMatches.map((m: any) => m.suggestedBy);
      const mutualFriends = potentialMatchmakers.filter((mm: string) => currentMatchmakers.has(mm));
      
      if (mutualFriends.length > 0) {
        const mutualFriendUsers = mutualFriends
          .map((id: string) => allUsers.find((u: any) => u.id === id))
          .filter((u: any) => u !== undefined);
        
        const matchedBy = currentUserMatches.find((m: any) => mutualFriends.includes(m.suggestedBy));
        const matchmakerUserId = matchedBy?.suggestedBy || mutualFriends[0];
        const matchmakerUser = allUsers.find((u: any) => u.id === matchmakerUserId);
        
        recommendations.push({
          id: `rec-${potentialMatch.id}`,
          user: potentialMatch,
          otherUser: potentialMatch,
          mutualFriends: mutualFriendUsers,
          mutualFriendCount: mutualFriends.length,
          matchmaker: matchmakerUser,
          matchedBy,
          vouchNote: "You have mutual friends!",
          status: 'pending',
        });
      }
    }
    
    return recommendations.sort((a, b) => b.mutualFriendCount - a.mutualFriendCount);
  }, [allUsers, allMatches, myMatches, userId]);

  const pendingMatches = matches.filter((m: any) => m.status === "pending");
  
  // Prefer recommended matches (from friend network) first, then pending matches
  const allMatchesList = [
    ...recommendedMatches.filter((r: any) => !pendingMatches.find(m => m.id === r.matchedBy?.id)),
    ...pendingMatches,
  ];
  
  const currentMatch = allMatchesList[currentIndex];

  const handleAction = (action: "like" | "pass") => {
    if (!currentMatch) return;

    const status = action === "like" ? "accepted" : "rejected";
    const acceptedAt = action === "like" ? Date.now() : undefined;
    
    // Update match status using InstantDB transaction
    db.transact(
      db.tx.matches[currentMatch.id].update({
        status,
        ...(acceptedAt && { acceptedAt }),
      })
    );

    if (action === "like") {
      toast({
        title: "Request Sent",
        description: `We've let ${currentMatch.matchmaker?.name || currentMatch.matchmaker?.name} know you're interested.`,
      });
    }

          setTimeout(() => {
            if (currentIndex < allMatchesList.length - 1) {
              setCurrentIndex((prev) => prev + 1);
            } else {
              setCurrentIndex(0);
              toast({
                title: "All caught up!",
                description: "Check back later for more vouched matches.",
              });
            }
          }, 300);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading matches...</div>
      </div>
    );
  }

  if (!currentMatch) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-8">
        <Heart className="w-16 h-16 text-muted-foreground mb-4" />
        <h2 className="text-[28px] font-bold mb-2">All Caught Up!</h2>
        <p className="text-muted-foreground">
          No new matches right now. Check back soon or invite friends to grow the network.
        </p>
      </div>
    );
  }

  const otherUser = currentMatch.otherUser || currentMatch.user;
  const mutualFriends = currentMatch.mutualFriends || [];

  return (
    <div className="flex flex-col items-center h-full">
      <header className="text-center mb-6 w-full flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Matches</h1>
        <button className="text-primary font-medium text-[17px]">Filter</button>
      </header>

      <div className="relative w-full max-w-sm h-[620px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMatch.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 w-full h-full"
          >
            <div className="w-full h-full bg-white rounded-[20px] shadow-lg overflow-hidden flex flex-col relative">
              <div className="relative h-[68%] w-full overflow-hidden">
                <img
                  src={(() => {
                    const photos = otherUser?.photos ? (typeof otherUser.photos === 'string' ? JSON.parse(otherUser.photos) : otherUser.photos) : [];
                    return photos?.[0] || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop";
                  })()}
                  alt={otherUser?.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40" />

                <div className="absolute bottom-4 left-4 text-white">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-[32px] font-bold leading-tight">
                      {otherUser?.name || "Unknown"}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1 text-white/90 text-[15px] font-medium">
                    <MapPin className="w-3.5 h-3.5" />
                    New York, NY
                  </div>
                </div>

                <div className="absolute top-4 left-4 flex gap-2 flex-col">
                  <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-[13px] font-semibold text-black shadow-sm">
                    {otherUser?.relationshipGoal?.replace("_", " ") || "Looking to connect"}
                  </div>
                  {mutualFriends.length > 0 && (
                    <div className="bg-primary/90 backdrop-blur-md px-3 py-1.5 rounded-full text-[12px] font-semibold text-white shadow-sm flex items-center gap-1">
                      <span>🔗</span>
                      {mutualFriends.length} mutual friend{mutualFriends.length > 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 p-5 bg-white flex flex-col justify-between">
                <div>
                  <div className="bg-secondary rounded-xl p-4 mb-4 relative">
                    <div className="flex items-center gap-2 mb-1.5">
                      {mutualFriends.length > 0 && (
                        <span className="inline-block bg-primary/20 text-primary text-[11px] font-bold px-2 py-0.5 rounded-full">NETWORK MATCH</span>
                      )}
                      <span className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wide">
                        Vouched by {currentMatch.matchmaker?.name || "Friend"}
                      </span>
                    </div>
                    <p className="text-[16px] leading-snug text-foreground">
                      "{currentMatch.vouchNote || "They think you two would be a great match!"}"
                    </p>
                    {mutualFriends.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-border/30">
                        <p className="text-[13px] text-muted-foreground font-medium mb-2">Connected through:</p>
                        <div className="flex gap-2 flex-wrap">
                          {mutualFriends.slice(0, 3).map((friend: any) => {
                            const friendPhotos = friend.photos ? (typeof friend.photos === 'string' ? JSON.parse(friend.photos) : friend.photos) : [];
                            return (
                              <div key={friend.id} className="flex items-center gap-1 bg-white/50 px-2 py-1 rounded-full">
                                <img src={friendPhotos?.[0]} alt={friend.name} className="w-5 h-5 rounded-full object-cover" />
                                <span className="text-[12px] font-medium">{friend.name}</span>
                              </div>
                            );
                          })}
                          {mutualFriends.length > 3 && (
                            <div className="px-2 py-1 text-[12px] font-medium text-muted-foreground">
                              +{mutualFriends.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex gap-2 flex-wrap">
                      <span className="px-3 py-1 rounded-full bg-secondary text-[13px] font-medium text-foreground">
                        {otherUser?.bio?.substring(0, 30) || "New to Vouche"}
                      </span>
                    </div>
                    
                    {otherUser?.interests && (() => {
                      const otherInterests = typeof otherUser.interests === 'string' ? JSON.parse(otherUser.interests) : otherUser.interests;
                      const userInterests = currentUser?.interests ? (typeof currentUser.interests === 'string' ? JSON.parse(currentUser.interests) : currentUser.interests) : [];
                      if (otherInterests && otherInterests.length > 0) {
                        const commonInterests = otherInterests.filter((i: string) => userInterests.includes(i));
                        return (
                          <div>
                            <p className="text-[12px] font-semibold text-muted-foreground mb-2">Interests:</p>
                            <div className="flex gap-2 flex-wrap">
                              {otherInterests.map((interest: string) => (
                                <span
                                  key={interest}
                                  className={`px-2.5 py-1 rounded-full text-[12px] font-medium ${
                                    commonInterests.includes(interest)
                                      ? "bg-primary/20 text-primary"
                                      : "bg-secondary text-muted-foreground"
                                  }`}
                                >
                                  {commonInterests.includes(interest) ? "✓ " : ""}{interest}
                                </span>
                              ))}
                            </div>
                            {commonInterests.length > 0 && (
                              <p className="text-[11px] text-primary font-semibold mt-2">
                                {commonInterests.length} interest{commonInterests.length !== 1 ? 's' : ''} in common
                              </p>
                            )}
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-2">
                  <button
                    onClick={() => handleAction("pass")}
                    className="flex items-center justify-center gap-2 h-[50px] rounded-xl bg-secondary text-primary font-semibold text-[17px] hover:bg-secondary/80 transition-colors"
                  >
                    <X className="w-5 h-5" />
                    Pass
                  </button>
                  <button
                    onClick={() => handleAction("like")}
                    className="flex items-center justify-center gap-2 h-[50px] rounded-xl bg-primary text-white font-semibold text-[17px] hover:bg-primary/90 transition-colors shadow-sm"
                  >
                    <Heart className="w-5 h-5 fill-current" />
                    Connect
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

