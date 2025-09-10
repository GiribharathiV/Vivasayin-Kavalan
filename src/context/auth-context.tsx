
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null;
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
      setAuthLoading(true);
      if (loading) {
        return;
      }
      if (error) {
        console.error('Auth error:', error);
        setAuthLoading(false);
        return;
      }

      if (user) {
        const farmerDocRef = doc(db, 'farmers', user.uid);
        const farmerDoc = await getDoc(farmerDocRef);
        if (farmerDoc.exists()) {
          setFarmerData(farmerDoc.data());
          if (pathname === '/login' || pathname === '/register') {
            router.push('/');
          }
        } else {
          if (pathname !== '/register') {
            router.push('/register');
          }
        }
      } else {
        if (pathname !== '/login') {
          router.push('/login');
        }
      }
      setAuthLoading(false);
    };

    checkUser();
  }, [user, loading, error, router, pathname]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const publicRoutes = ['/login'];
  if (!user && !publicRoutes.includes(pathname)) {
     // Already handled by redirect logic, but as a fallback
    return (
      <div className="flex items-center justify-center h-screen">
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
