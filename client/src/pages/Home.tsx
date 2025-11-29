import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { matches } from "@/lib/data";
import { MapPin, Quote, Heart, X, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { toast } = useToast();
  const currentMatch = matches[currentIndex];

  const handleAction = (action: 'like' | 'pass') => {
    if (action === 'like') {
      toast({
        title: "Request Sent",
        description: `We've let ${currentMatch.vouchedBy} know you're interested.`,
      });
    }
    
    setTimeout(() => {
      if (currentIndex < matches.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setCurrentIndex(0);
        toast({
            title: "All caught up!",
            description: "Check back later for more vouched matches.",
        });
      }
    }, 300);
  };

  if (!currentMatch) return <div>No more matches</div>;

  return (
    <div className="flex flex-col items-center h-full">
      <header className="text-center mb-6 w-full flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">
          Matches
        </h1>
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
              {/* Image Section */}
              <div className="relative h-[68%] w-full overflow-hidden">
                <img 
                  src={currentMatch.image} 
                  alt={currentMatch.name} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40" />
                
                <div className="absolute bottom-4 left-4 text-white">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-[32px] font-bold leading-tight">{currentMatch.name}, {currentMatch.age}</h2>
                  </div>
                  <div className="flex items-center gap-1 text-white/90 text-[15px] font-medium">
                    <MapPin className="w-3.5 h-3.5" />
                    {currentMatch.location}
                  </div>
                </div>
                
                {/* Floating Intent Badge */}
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-[13px] font-semibold text-black shadow-sm">
                  {currentMatch.intent}
                </div>
              </div>

              {/* Content Section */}
              <div className="flex-1 p-5 bg-white flex flex-col justify-between">
                <div>
                  {/* Vouch Note */}
                  <div className="bg-secondary rounded-xl p-4 mb-4 relative">
                    <div className="flex items-center gap-2 mb-1.5">
                       <span className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wide">Vouched by {currentMatch.vouchedBy}</span>
                    </div>
                    <p className="text-[16px] leading-snug text-foreground">
                      "{currentMatch.vouchNote}"
                    </p>
                  </div>
                  
                  <div className="flex gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-secondary text-[13px] font-medium text-foreground">
                      {currentMatch.job}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-secondary text-[13px] font-medium text-foreground">
                      {currentMatch.mutualFriends} Mutual Friends
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <button 
                    onClick={() => handleAction('pass')}
                    className="flex items-center justify-center gap-2 h-[50px] rounded-xl bg-secondary text-primary font-semibold text-[17px] hover:bg-secondary/80 transition-colors"
                  >
                    <X className="w-5 h-5" />
                    Pass
                  </button>
                  <button 
                    onClick={() => handleAction('like')}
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