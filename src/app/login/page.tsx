
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithRedirect, getRedirectResult, signInWithPopup } from 'firebase/auth';
import { Leaf, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

// Define a simple SVG for the Google icon
const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px" {...props}>
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.022,35.244,44,30.036,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
);


export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // This effect runs once on mount to handle the result of a redirect.
    const handleRedirectResult = async () => {
      setLoading(true); // Show loader while we process
      try {
        const result = await getRedirectResult(auth);
        // If result is not null, the AuthProvider will detect the new auth state
        // and handle routing to the dashboard or registration page.
        if (result) {
          toast({ title: 'Success!', description: 'You have been logged in.' });
          // No need to router.push here, AuthProvider handles it.
        }
      } catch (error: any) {
        console.error('Error handling redirect result:', error);
        // Handle specific errors, like popup blocked
        if (error.code === 'auth/popup-blocked') {
            toast({
                variant: 'destructive',
                title: 'Popup Blocked',
                description: 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.',
            });
        } else {
            toast({
                variant: 'destructive',
                title: 'Authentication Error',
                description: error.message || 'Failed to sign in. Please try again.',
            });
        }
      } finally {
        setLoading(false); // Hide loader once processed
      }
    };

    handleRedirectResult();
  }, [toast]);


  const onSignInWithGoogle = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    // Use signInWithRedirect for a more reliable cross-browser experience.
    // The useEffect hook above will handle the result when the user returns.
    try {
        await signInWithRedirect(auth, provider);
    } catch (error: any) {
         console.error('Sign in with redirect error:', error);
         toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not initiate Google Sign-In. Please check your connection and try again.',
         });
         setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="inline-flex items-center justify-center bg-primary text-primary-foreground p-3 rounded-full mb-4 mx-auto shadow-md">
            <Leaf className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-bold text-primary">Vivasayin Kavalan</CardTitle>
          <CardDescription>Welcome! Please sign in to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center space-y-6">
            <p className="text-sm text-muted-foreground">Sign in with your Google account.</p>
            <Button onClick={onSignInWithGoogle} disabled={loading} className="w-full">
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <GoogleIcon className="mr-2" />
                  Sign in with Google
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
