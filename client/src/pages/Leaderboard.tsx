import { matchmakers } from "@/lib/data";
import { Trophy, TrendingUp, ChevronRight, Car, ShoppingBag, Utensils } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";

export default function Leaderboard() {
  const [points, setPoints] = useState(1200);

  const rewards = [
    {
      id: 'uber',
      name: 'Uber Eats',
      icon: Car,
      color: 'bg-black',
      rates: [
        { points: 500, value: '$5' },
        { points: 1000, value: '$10' },
        { points: 2000, value: '$25' },
      ]
    },
    {
      id: 'amazon',
      name: 'Amazon',
      icon: ShoppingBag,
      color: 'bg-orange-500',
      rates: [
        { points: 500, value: '$5' },
        { points: 1000, value: '$10' },
        { points: 2500, value: '$30' },
      ]
    },
    {
      id: 'cashback',
      name: 'Restaurant Cashback',
      icon: Utensils,
      color: 'bg-green-600',
      rates: [
        { points: 1000, value: '$15 Credit' },
        { points: 2000, value: '$35 Credit' },
      ]
    }
  ];

  return (
    <div className="max-w-md mx-auto">
      <header className="mb-6">
        <h1 className="text-[34px] font-bold text-foreground mb-2">Rewards</h1>
      </header>

      {/* Rewards Card */}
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
                          className={`flex flex-col items-center justify-center p-2 rounded-[12px] border transition-all ${
                            points >= rate.points 
                              ? 'border-primary/30 bg-primary/5 hover:bg-primary/10 cursor-pointer' 
                              : 'border-border bg-secondary opacity-50 cursor-not-allowed'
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