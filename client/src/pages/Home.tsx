import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { matches } from "@/lib/data";
import { MapPin, UserRound, Quote, Heart, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { toast } = useToast();
  const currentMatch = matches[currentIndex];

  const handleAction = (action: 'like' | 'pass') => {
    if (action === 'like') {
      toast({
        title: "Request Sent!",
        description: `We've let ${currentMatch.vouchedBy} know you're interested in ${currentMatch.name}.`,
      });
    }
    
    setTimeout(() => {
      if (currentIndex < matches.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        // Reset for demo purposes or show empty state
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
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <header className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-2">
          Your Vouched Matches
        </h1>
        <p className="text-muted-foreground text-sm md:text-base">
          Curated by your inner circle.
        </p>
      </header>

      <div className="relative w-full max-w-md h-[600px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMatch.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -100, rotate: -5 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="absolute inset-0 w-full h-full"
          >
            <div className="w-full h-full bg-card rounded-3xl shadow-xl overflow-hidden border border-border flex flex-col relative group">
              {/* Image Section */}
              <div className="relative h-[65%] w-full overflow-hidden">
                <img 
                  src={currentMatch.image} 
                  alt={currentMatch.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-80" />
                
                <div className="absolute bottom-4 left-4 text-white">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-3xl font-bold font-serif">{currentMatch.name}</h2>
                    <span className="text-xl font-light opacity-90">{currentMatch.age}</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/80 text-sm mt-1">
                    <MapPin className="w-3 h-3" />
                    {currentMatch.location}
                  </div>
                </div>

                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white border border-white/30">
                  {currentMatch.intent}
                </div>
              </div>

              {/* Content Section */}
              <div className="flex-1 p-6 bg-card flex flex-col justify-between">
                <div>
                  <div className="flex items-start gap-3 mb-4">
                    <div className="bg-primary/10 p-2 rounded-full">
                      <Quote className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground font-medium mb-1">
                        Vouched by {currentMatch.vouchedBy}
                      </p>
                      <p className="text-foreground italic text-sm leading-relaxed">
                        "{currentMatch.vouchNote}"
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 flex-wrap">
                    <span className="bg-secondary px-3 py-1 rounded-full text-xs font-medium text-secondary-foreground">
                      {currentMatch.job}
                    </span>
                    <span className="bg-muted px-3 py-1 rounded-full text-xs font-medium text-muted-foreground">
                      {currentMatch.mutualFriends} Mutual Friends
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <button 
                    onClick={() => handleAction('pass')}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl border border-border hover:bg-muted transition-colors text-muted-foreground font-medium"
                  >
                    <X className="w-5 h-5" />
                    Pass
                  </button>
                  <button 
                    onClick={() => handleAction('like')}
                    className="flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium shadow-lg shadow-primary/20"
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