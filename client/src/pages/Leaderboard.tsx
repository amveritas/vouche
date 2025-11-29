import { matchmakers } from "@/lib/data";
import { Trophy, Award, Gift, TrendingUp } from "lucide-react";

export default function Leaderboard() {
  return (
    <div className="max-w-md mx-auto">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Top Matchmakers</h1>
        <p className="text-muted-foreground">
          Earn rewards for every successful connection.
        </p>
      </header>

      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 opacity-10">
          <Trophy className="w-32 h-32 rotate-12" />
        </div>
        <div className="relative z-10">
          <h3 className="font-serif font-bold text-xl mb-2 flex items-center gap-2">
            <Gift className="w-5 h-5 text-primary" />
            Your Rewards
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            You have <span className="font-bold text-foreground">1,200 points</span> available.
          </p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            <div className="flex-shrink-0 bg-white rounded-lg p-3 shadow-sm border border-border w-32">
              <div className="font-bold text-primary mb-1">20% Off</div>
              <div className="text-xs text-muted-foreground">Dinner for two</div>
            </div>
            <div className="flex-shrink-0 bg-white rounded-lg p-3 shadow-sm border border-border w-32">
              <div className="font-bold text-primary mb-1">Free Drink</div>
              <div className="text-xs text-muted-foreground">At The Nook</div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm font-medium text-muted-foreground px-4">
          <span>Rank</span>
          <span>Matchmaker</span>
          <span>Score</span>
        </div>
        
        {matchmakers.map((maker, index) => (
          <div 
            key={maker.id}
            className="bg-card border border-border rounded-xl p-4 flex items-center gap-4 shadow-sm transition-transform hover:scale-[1.02]"
          >
            <div className="font-serif font-bold text-xl text-muted-foreground w-8 text-center">
              #{index + 1}
            </div>
            
            <div className="relative">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-background ring-1 ring-border">
                <img src={maker.avatar} alt={maker.name} className="w-full h-full object-cover" />
              </div>
              {index === 0 && (
                <div className="absolute -top-1 -right-1 bg-yellow-400 text-yellow-900 p-1 rounded-full shadow-sm">
                  <Trophy className="w-3 h-3" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-foreground">{maker.name}</h3>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> {maker.matchesMade} pairs
                </span>
                <span className="flex items-center gap-1 text-primary">
                  <Award className="w-3 h-3" /> {maker.successfulDates} dates
                </span>
              </div>
            </div>

            <div className="font-mono font-medium text-primary">
              {maker.points.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}