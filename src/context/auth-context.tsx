
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null | undefined;
  loading: boolean;
  farmerData: any | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  farmerData: null,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, authLoading, error] = useAuthState(auth);
  const [farmerData, setFarmerData] = useState(null);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const checkUserAndRedirect = async () => {
      if (authLoading) {
        // Still waiting for Firebase to determine the auth state.
        return;
      }
      
      const isAuthRoute = pathname === '/login' || pathname === '/register';

      if (user) {
        // User is authenticated, now check for their profile data.
        try {
            const farmerDocRef = doc(db, 'farmers', user.uid);
            const farmerDoc = await getDoc(farmerDocRef);

            if (farmerDoc.exists()) {
                setFarmerData(farmerDoc.data());
                // User is registered. If they are on an auth page, redirect them to the dashboard.
                if (isAuthRoute) {
                    router.push('/');
                }
            } else {
                // User is authenticated but has no profile. Redirect to registration.
                if (pathname !== '/register') {
                    router.push('/register');
                }
            }
        } catch(e) {
            console.error("Failed to fetch farmer document", e);
             // If there's an error, it's safer to sign out and redirect to login.
             auth.signOut();
             router.push('/login');
        }
      } else {
        // No user is authenticated. Redirect to login if they are on a protected route.
        if (!isAuthRoute) {
          router.push('/login');
        }
      }
      // All checks are complete.
      setIsDataLoading(false);
    };

    checkUserAndRedirect();
  }, [user, authLoading, error, router, pathname]);

  // Combine auth loading and our internal data loading states.
  const isLoading = authLoading || isDataLoading;
  const isAuthRoute = pathname === '/login' || pathname === '/register';

  // While loading, if we're not on an auth route, show a global spinner.
  // This prevents rendering children of protected routes before auth is ready.
  if (isLoading && !isAuthRoute) {
     return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // If we've finished loading and we are still on an auth route, render the children
  // (which will be the Login or Register page).
  if (!isLoading && isAuthRoute) {
      return (
        <AuthContext.Provider value={{ user, loading: isLoading, farmerData }}>
          {children}
        </AuthContext.Provider>
      );
  }

  // If we've finished loading and we have a user and their data, render the main app.
  if (!isLoading && user && farmerData) {
     return (
        <AuthContext.Provider value={{ user, loading: isLoading, farmerData }}>
          {children}
        </AuthContext.Provider>
      );
  }

  // Fallback for edge cases, e.g., finished loading but no user on a protected route
  // The useEffect will handle the redirect, but this prevents a flash of content.
  return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
  );
}

export const useAuth = () => useContext(AuthContext);
