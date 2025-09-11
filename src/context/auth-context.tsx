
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
        // Wait until Firebase auth state is resolved
        return;
      }
      
      const isAuthRoute = pathname === '/login' || pathname === '/register';

      if (user) {
        try {
            const farmerDocRef = doc(db, 'farmers', user.uid);
            const farmerDoc = await getDoc(farmerDocRef);

            if (farmerDoc.exists()) {
                setFarmerData(farmerDoc.data());
                // If user is registered and on an auth route, send to dashboard
                if (isAuthRoute) {
                    router.push('/');
                }
            } else {
                // User is authenticated but has no profile data. Send to registration.
                if (pathname !== '/register') {
                    router.push('/register');
                }
            }
        } catch(e) {
            console.error("Failed to fetch farmer document", e);
             // If there's an error, sign out and send to login to be safe.
             auth.signOut();
        }
      } else {
        // No user is authenticated, redirect to login if not on a public route.
        if (!isAuthRoute) {
          router.push('/login');
        }
      }
      setIsDataLoading(false);
    };

    checkUserAndRedirect();
  }, [user, authLoading, error, router, pathname]);

  const isLoading = authLoading || isDataLoading;
  const isAuthRoute = pathname === '/login' || pathname === '/register';

  if (isLoading && !isAuthRoute) {
     return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading: isLoading, farmerData }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
