import { User, Heart, Award, MessageSquare, Calendar } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const isActive = (path: string) => location === path;

  return (
    <div className="min-h-screen bg-secondary font-sans selection:bg-primary/20">
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-border md:top-0 md:bottom-auto md:border-b md:border-t-0">
        <div className="max-w-2xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-[22px] font-semibold tracking-tight text-foreground hover:opacity-80 transition-opacity">
            Vouche
          </Link>
          
          <div className="flex items-center justify-between md:justify-end w-full md:w-auto md:space-x-8 px-4 md:px-0">
            <Link href="/" className={`flex flex-col items-center justify-center w-12 h-full md:w-auto transition-colors ${isActive('/') ? 'text-primary' : 'text-muted-foreground'}`}>
              <Heart className="w-6 h-6 mb-0.5" strokeWidth={isActive('/') ? 2.5 : 2} fill={isActive('/') ? "currentColor" : "none"} />
              <span className="text-[10px] font-medium md:hidden">Matches</span>
            </Link>
            
            <Link href="/leaderboard" className={`flex flex-col items-center justify-center w-12 h-full md:w-auto transition-colors ${isActive('/leaderboard') ? 'text-primary' : 'text-muted-foreground'}`}>
              <Award className="w-6 h-6 mb-0.5" strokeWidth={isActive('/leaderboard') ? 2.5 : 2} />
              <span className="text-[10px] font-medium md:hidden">Top</span>
            </Link>
            
            <Link href="/feedback" className={`flex flex-col items-center justify-center w-12 h-full md:w-auto transition-colors ${isActive('/feedback') ? 'text-primary' : 'text-muted-foreground'}`}>
              <MessageSquare className="w-6 h-6 mb-0.5" strokeWidth={isActive('/feedback') ? 2.5 : 2} />
              <span className="text-[10px] font-medium md:hidden">Feedback</span>
            </Link>
            
            <div className="w-px h-6 bg-border mx-2 hidden md:block"></div>
            
            <Link href="/profile">
              <button className="p-1 ml-2 hidden md:block">
                <div className={`w-8 h-8 rounded-full overflow-hidden border transition-all ${isActive('/profile') ? 'border-primary ring-2 ring-primary/20' : 'border-border/50'}`}>
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop" alt="Profile" className="w-full h-full object-cover" />
                </div>
              </button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="pb-24 pt-8 md:pt-24 max-w-2xl mx-auto px-4 md:px-6 min-h-[calc(100vh-4rem)]">
        {children}
      </main>
    </div>
  );
}