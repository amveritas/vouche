'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { UserProvider, useUser } from '@/lib/UserContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toaster';
import { queryClient } from '@/lib/queryClient';
import SimpleLogin from '@/components/auth/SimpleLogin';
import { Loader2 } from 'lucide-react';

function AuthWrapper({ children }: { children: React.ReactNode }) {
  let userId: string | null = null;
  let isLoading = false;
  
  try {
    const authState = useUser();
    userId = authState.userId;
    isLoading = authState.isLoading;
  } catch (error) {
    console.error('AuthWrapper - Error getting user:', error);
    // If there's an error, default to showing login
    userId = null;
    isLoading = false;
  }

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        backgroundColor: '#f3f4f6'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: '#3b82f6' }} />
          <p style={{ color: '#4b5563' }}>Loading...</p>
        </div>
      </div>
    );
  }

  // If not signed in, show login
  if (!userId) {
    return <SimpleLogin />;
  }

  // If signed in, show app content
  return <>{children}</>;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <TooltipProvider>
          <Toaster />
          <AuthWrapper>
            {children}
          </AuthWrapper>
        </TooltipProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}
