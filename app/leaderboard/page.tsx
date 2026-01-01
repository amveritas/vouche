'use client';

import { useMemo } from "react";
import { Trophy, TrendingUp, ChevronRight, Car, ShoppingBag, Utensils } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { db } from "@/lib/db";
import { useUser } from "@/lib/UserContext";
import { useToast } from "@/hooks/use-toast";
import VerificationGate from "@/components/VerificationGate";

export default function Leaderboard() {
  const { userId } = useUser();
  const { toast } = useToast();

  const { data } = db.useQuery({
    matchmakerPoints: {},
    users: {},
  });

  const stats = data?.matchmakerPoints?.find((p: any) => p.userId === userId);
  const allUsers = data?.users || [];

  // Calculate leaderboard from all points
  const leaderboard = useMemo(() => {
    if (!data?.matchmakerPoints) return [];
    const sorted = [...(data.matchmakerPoints || [])]
      .sort((a: any, b: any) => b.totalPoints - a.totalPoints)
      .slice(0, 10);
    return sorted.map((points: any) => ({
      ...points,
      user: allUsers.find((u: any) => u.id === points.userId),
    }));
  }, [data?.matchmakerPoints, allUsers]);

  const rewards = [
    {
      id: "uber",
      name: "Uber Eats",
      icon: Car,
      color: "bg-black",
      rates: [
        { points: 500, value: "$5" },
        { points: 1000, value: "$10" },
        { points: 2000, value: "$25" },
      ],
    },
    {
      id: "amazon",
      name: "Amazon",
      icon: ShoppingBag,
      color: "bg-orange-500",
      rates: [
        { points: 500, value: "$5" },
        { points: 1000, value: "$10" },
        { points: 2500, value: "$30" },
      ],
    },
    {
      id: "cashback",
      name: "Restaurant Cashback",
      icon: Utensils,
      color: "bg-green-600",
      rates: [
        { points: 1000, value: "$15 Credit" },
        { points: 2000, value: "$35 Credit" },
      ],
    },
  ];

  const points = stats?.totalPoints || 0;

  return (
    <VerificationGate>
      <div className="max-w-md mx-auto">
        {/* Header removed - Layout component now provides it */}

      <div className="bg-gradient-to-br from-primary to-blue-600 rounded-[20px] p-6 mb-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-20">
          <Trophy className="w-40 h-40 -mr-10 -mt-10 rotate-12" />
        </div>
        <div className="relative z-10">
          <h3 className="font-semibold text-[17px] mb-1 opacity-90">Available Points</h3>
          <div className="text-[40px] font-bold mb-4 tracking-tight">{points.toLocaleString()}</div>

          <Dialog>
            <DialogTrigger asChild>
              <button className="bg-white text-primary px-6 py-3 rounded-full text-[17px] font-semibold hover:bg-white/90 transition-colors shadow-sm w-full sm:w-auto">
                Redeem Rewards
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-secondary/95 backdrop-blur-xl border-0 rounded-[24px] p-0 gap-0 overflow-hidden">
              <DialogHeader className="p-6 pb-4 bg-white border-b border-border/50">
                <DialogTitle className="text-[22px] font-bold">Redeem Points</DialogTitle>
                <DialogDescription className="text-[15px]">
                  Convert your {points.toLocaleString()} points into rewards.
                </DialogDescription>
              </DialogHeader>

              <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                {rewards.map((reward) => (
                  <div key={reward.id} className="bg-white rounded-[16px] p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-full ${reward.color} flex items-center justify-center text-white`}>
                        <reward.icon className="w-5 h-5" />
                      </div>
                      <h4 className="text-[17px] font-semibold">{reward.name}</h4>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {reward.rates.map((rate, i) => (
                        <button
                          key={i}
                          disabled={points < rate.points}
                          onClick={() => {
                            if (points < rate.points) {
                              toast({
                                title: "Failed to Redeem",
                                description: "Not enough points",
                                variant: "destructive",
                              });
                              return;
                            }
                            
                            // Generate ID for new reward
                            const rewardId = crypto.randomUUID();
                            db.transact(
                              db.tx.rewards[rewardId].update({
                                userId,
                                rewardType: `${reward.name} ${rate.value}`,
                                pointsCost: rate.points,
                                redeemed: false,
                                createdAt: Date.now(),
                              })
                            );
                            
                            // Deduct points separately
                            const currentPoints = stats?.totalPoints || 0;
                            db.transact(
                              db.tx.matchmakerPoints[userId].update({
                                totalPoints: currentPoints - rate.points,
                              })
                            );
                            
                            toast({
                              title: "Reward Redeemed!",
                              description: "Check your email for your reward code.",
                            });
                          }}
                          className={`flex flex-col items-center justify-center p-2 rounded-[12px] border transition-all ${
                            points >= rate.points
                              ? "border-primary/30 bg-primary/5 hover:bg-primary/10 cursor-pointer"
                              : "border-border bg-secondary opacity-50 cursor-not-allowed"
                          }`}
                        >
                          <span className="text-[15px] font-bold text-foreground">{rate.value}</span>
                          <span className="text-[11px] font-medium text-muted-foreground">{rate.points} pts</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white rounded-[20px] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-secondary flex justify-between items-center">
          <h3 className="text-[20px] font-semibold">Top Matchmakers</h3>
          <button className="text-primary text-[15px] font-medium">See All</button>
        </div>

        <div className="divide-y divide-secondary">
          {leaderboard.map((maker: any, index: number) => (
            <div key={maker.userId} className="flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors cursor-pointer">
              <div className="w-6 text-center font-semibold text-muted-foreground text-[17px]">
                #{index + 1}
              </div>

              <div className="relative">
                <img
                  src={maker.user?.photos?.[0] || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"}
                  alt={maker.user?.name}
                  className="w-12 h-12 rounded-full object-cover border border-border"
                />
                {index === 0 && (
                  <div className="absolute -top-1 -right-1 bg-yellow-400 text-white p-0.5 rounded-full shadow-sm border border-white">
                    <Trophy className="w-3 h-3" />
                  </div>
                )}
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-[17px] text-foreground">{maker.user?.name || "User"}</h3>
                <div className="text-[15px] text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {maker.successfulMatches} successful dates
                </div>
              </div>

              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="font-semibold text-foreground">{maker.totalPoints.toLocaleString()}</span>
                <ChevronRight className="w-5 h-5 opacity-30" />
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </VerificationGate>
  );
}
