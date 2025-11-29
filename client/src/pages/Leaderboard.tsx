import { matchmakers } from "@/lib/data";
import { Trophy, TrendingUp, ChevronRight } from "lucide-react";

export default function Leaderboard() {
  return (
    <div className="max-w-md mx-auto">
      <header className="mb-6">
        <h1 className="text-[34px] font-bold text-foreground mb-2">Leaderboard</h1>
      </header>

      {/* Rewards Card */}
      <div className="bg-gradient-to-br from-primary to-blue-600 rounded-[20px] p-6 mb-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-20">
          <Trophy className="w-40 h-40 -mr-10 -mt-10 rotate-12" />
        </div>
        <div className="relative z-10">
          <h3 className="font-semibold text-[17px] mb-1 opacity-90">Current Points</h3>
          <div className="text-[40px] font-bold mb-4 tracking-tight">1,200</div>
          
          <div className="flex gap-3">
            <button className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-[15px] font-medium border border-white/30 hover:bg-white/30 transition-colors">
              Redeem Rewards
            </button>
            <button className="bg-white text-primary px-4 py-2 rounded-full text-[15px] font-medium hover:bg-white/90 transition-colors">
              Invite Friends
            </button>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-[20px] shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-secondary flex justify-between items-center">
            <h3 className="text-[20px] font-semibold">Top Matchmakers</h3>
            <button className="text-primary text-[15px] font-medium">See All</button>
        </div>
        
        <div className="divide-y divide-secondary">
          {matchmakers.map((maker, index) => (
            <div 
              key={maker.id}
              className="flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors cursor-pointer"
            >
              <div className="w-6 text-center font-semibold text-muted-foreground text-[17px]">
                {index + 1}
              </div>
              
              <div className="relative">
                <img src={maker.avatar} alt={maker.name} className="w-12 h-12 rounded-full object-cover border border-border" />
                {index === 0 && (
                  <div className="absolute -top-1 -right-1 bg-yellow-400 text-white p-0.5 rounded-full shadow-sm border border-white">
                    <Trophy className="w-3 h-3" />
                  </div>
                )}
              </div>

              <div className="flex-1">
                <h3 className="font-semibold text-[17px] text-foreground">{maker.name}</h3>
                <div className="text-[15px] text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {maker.successfulDates} successful dates
                </div>
              </div>

              <div className="flex items-center gap-2 text-muted-foreground">
                 <span className="font-semibold text-foreground">{maker.points.toLocaleString()}</span>
                 <ChevronRight className="w-5 h-5 opacity-30" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}