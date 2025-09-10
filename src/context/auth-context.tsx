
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
  const [user, loading, error] = useAuthState(auth);
  const [farmerData, setFarmerData] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const checkUser = async () => {
      if (loading) {
        // Still waiting for Firebase auth state
        return;
      }

      setAuthLoading(true);

      if (error) {
        console.error('Auth error:', error);
        // Potentially handle auth errors, e.g., redirect to an error page
        setAuthLoading(false);
        return;
      }

      const isAuthRoute = pathname === '/login' || pathname === '/register';

      if (user) {
        const farmerDocRef = doc(db, 'farmers', user.uid);
        const farmerDoc = await getDoc(farmerDocRef);

        if (farmerDoc.exists()) {
          setFarmerData(farmerDoc.data());
          if (isAuthRoute) {
            router.push('/');
          }
        } else {
          // User is authenticated but not registered
          if (pathname !== '/register') {
            router.push('/register');
          }
        }
      } else {
        // No user is authenticated
        if (!isAuthRoute) {
          router.push('/login');
        }
      }
      setAuthLoading(false);
    };

    checkUser();
  }, [user, loading, error, router, pathname]);
  
  const isProtectedRoute = !['/login', '/register'].includes(pathname);

  // While loading auth state on protected routes, show a spinner to prevent content flashing.
  // This avoids rendering children until we know if a redirect is needed.
  if ((loading || authLoading) && isProtectedRoute) {
     return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }


  return (
    <AuthContext.Provider value={{ user, loading: authLoading, farmerData }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
