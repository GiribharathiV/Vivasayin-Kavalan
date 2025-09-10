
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
  const [clientLoaded, setClientLoaded] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setClientLoaded(true);
  }, []);

  useEffect(() => {
    const checkUser = async () => {
      setAuthLoading(true);
      if (loading) {
        return; // Wait until firebase auth state is loaded
      }
      if (error) {
        console.error('Auth error:', error);
        setAuthLoading(false);
        // Potentially redirect to an error page or show a message
        return;
      }

      const isPublicRoute = pathname === '/login' || pathname === '/register';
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
          // If user is logged in but has no farmer profile, redirect to registration
          if (pathname !== '/register') {
            router.push('/register');
          }
        }
      } else {
        // If user is not logged in, redirect to login unless it's a public route
        if (!isPublicRoute) {
          router.push('/login');
        }
      }
      setAuthLoading(false);
    };

    checkUser();
  }, [user, loading, error, router, pathname]);

  if (!clientLoaded || authLoading || loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // Render children only when auth state is resolved and not on a protected route without a user
  const isProtectedRoute = !['/login', '/register'].includes(pathname);
  if (!user && isProtectedRoute) {
    // This will be handled by the redirect logic in useEffect, but this prevents flashing of content.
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
