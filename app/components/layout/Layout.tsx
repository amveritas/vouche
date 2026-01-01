'use client';

import { User, Heart, Award, MessageSquare, ChevronLeft, Home, Trophy } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Normalize pathname to handle trailing slashes and ensure consistent matching
  const normalizedPathname = pathname?.split('?')[0].replace(/\/$/, '') || '/';
  const isActive = (path: string) => normalizedPathname === path;
  const isHome = normalizedPathname === "/";

  const getPageTitle = () => {
    if (isHome) return "Vouche";
    if (normalizedPathname === "/feedback") return "Feedback";
    if (normalizedPathname === "/leaderboard") return "Rewards";
    if (normalizedPathname === "/profile") return "Profile";
    return "Vouche";
  };

  return (
    <div className="min-h-screen bg-secondary font-sans selection:bg-primary/20 flex flex-col">
      {/* Top Header with Back Button */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="max-w-md mx-auto px-4 h-[56px] flex items-center justify-between">
          {!isHome ? (
            <button
              type="button"
              onClick={() => router.push("/")}
              className="flex items-center gap-2 text-foreground hover:text-primary transition-colors min-w-[60px]"
              aria-label="Go back to home"
            >
              <ChevronLeft className="w-6 h-6" />
              <span className="text-[17px] font-medium">Back</span>
            </button>
          ) : (
            <div className="w-16" aria-hidden="true" />
          )}
          
          <h1 className="text-[20px] font-bold text-foreground">
            {getPageTitle()}
          </h1>

          {!isHome ? (
            <button
              type="button"
              onClick={() => router.push("/")}
              className="text-primary text-[17px] font-medium hover:opacity-80 transition-opacity"
              aria-label="Go to home"
            >
              Home
            </button>
          ) : (
            <div className="w-16" aria-hidden="true" />
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 pt-4 max-w-md mx-auto px-4 md:px-6">
        {children}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-t border-border shadow-lg">
        <div className="max-w-md mx-auto px-2 py-2">
          <div className="flex items-center justify-around">
            <Link href="/" className={`flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all min-w-[60px] ${
              isActive('/') ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}>
              <Home className={`w-6 h-6 ${isActive('/') ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[11px] font-medium ${isActive('/') ? 'font-semibold' : ''}`}>
                Home
              </span>
            </Link>
            
            <Link href="/leaderboard" className={`flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all min-w-[60px] ${
              isActive('/leaderboard') ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}>
              <Trophy className={`w-6 h-6 ${isActive('/leaderboard') ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[11px] font-medium ${isActive('/leaderboard') ? 'font-semibold' : ''}`}>
                Rewards
              </span>
            </Link>
            
            <Link href="/feedback" className={`flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all min-w-[60px] ${
              isActive('/feedback') ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}>
              <MessageSquare className={`w-6 h-6 ${isActive('/feedback') ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[11px] font-medium ${isActive('/feedback') ? 'font-semibold' : ''}`}>
                Feedback
              </span>
            </Link>
            
            <Link href="/profile" className={`flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all min-w-[60px] ${
              isActive('/profile') ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}>
              <User className={`w-6 h-6 ${isActive('/profile') ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[11px] font-medium ${isActive('/profile') ? 'font-semibold' : ''}`}>
                Profile
              </span>
            </Link>
          </div>
        </div>
      </nav>
    </div>
  );
}