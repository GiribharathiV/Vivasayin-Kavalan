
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
      // Don't do anything until Firebase auth state is resolved
      if (loading) {
        return;
      }

      setAuthLoading(true);

      if (error) {
        console.error('Auth error:', error);
        setAuthLoading(false);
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
             // If there's an error fetching the document, don't leave the user hanging
             // Log them out to be safe and send to login
             auth.signOut();
             router.push('/login');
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
  
  // Routes that do not require authentication or loading screens
  const publicRoutes = ['/login', '/register'];
  const isPublicRoute = publicRoutes.includes(pathname);

  // If we are loading auth state and are not on a public route, show a spinner.
  // This prevents the dashboard or other protected content from flashing before the redirect.
  if ((loading || authLoading) && !isPublicRoute) {
     return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // If we are on a public route, we don't want to render the children until loading is false.
  // This prevents the login page from flashing while the auth provider decides to redirect.
  if ((loading || authLoading) && isPublicRoute) {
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
