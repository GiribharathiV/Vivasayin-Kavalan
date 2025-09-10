
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Leaf, Phone, KeyRound, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const phoneSchema = z.object({
  phoneNumber: z.string().min(10, 'Please enter a valid 10-digit phone number.').max(13, 'Please enter a valid phone number with country code.'),
});

const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits.'),
});


export default function LoginPage() {
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phoneNumber: '+91' },
  });

  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  useEffect(() => {
    // Initialize reCAPTCHA verifier only once on the client side
    // It will be rendered in the div with id 'recaptcha-container'
    if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
            'size': 'invisible',
            'callback': (response: any) => {
                // reCAPTCHA solved, you can proceed with sign-in
            }
        });
    }
  }, []);

  const onSendOtp = async (values: z.infer<typeof phoneSchema>) => {
    setLoading(true);
    try {
      const appVerifier = recaptchaVerifierRef.current;
      if (!appVerifier) {
        throw new Error('reCAPTCHA verifier not initialized.');
      }
      const result = await signInWithPhoneNumber(auth, values.phoneNumber, appVerifier);
      setConfirmationResult(result);
      setIsOtpSent(true);
      toast({ title: 'OTP Sent!', description: `An OTP has been sent to ${values.phoneNumber}.` });
    } catch (error) {
      console.error('Error sending OTP:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to send OTP. Please check the number or try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (values: z.infer<typeof otpSchema>) => {
    setLoading(true);
    try {
      await confirmationResult.confirm(values.otp);
      toast({ title: 'Success!', description: 'You have been logged in successfully.' });
      router.push('/');
    } catch (error) {
      console.error('Error verifying OTP:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Invalid OTP. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
       <div id="recaptcha-container"></div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="inline-flex items-center justify-center bg-primary text-primary-foreground p-3 rounded-full mb-4 mx-auto shadow-md">
            <Leaf className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-bold text-primary">Vivasayin Kavalan</CardTitle>
          <CardDescription>Welcome! Please sign in to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          {!isOtpSent ? (
             <Form {...phoneForm}>
             <form onSubmit={phoneForm.handleSubmit(onSendOtp)} className="space-y-6">
                <FormField
                  control={phoneForm.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Phone/> Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="E.g., +919876543210" {...field} />
                      </FormControl>
                      <FormDescription>We'll send you an OTP to verify your number.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
               <Button type="submit" disabled={loading} className="w-full">
                 {loading ? <Loader2 className="animate-spin" /> : 'Send OTP'}
               </Button>
             </form>
           </Form>
          ) : (
            <Form {...otpForm}>
            <form onSubmit={otpForm.handleSubmit(onVerifyOtp)} className="space-y-6">
               <FormField
                 control={otpForm.control}
                 name="otp"
                 render={({ field }) => (
                   <FormItem>
                     <FormLabel className="flex items-center gap-2"><KeyRound/> Enter OTP</FormLabel>
                     <FormControl>
                       <Input placeholder="Enter 6-digit OTP" {...field} />
                     </FormControl>
                     <FormMessage />
                   </FormItem>
                 )}
               />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? <Loader2 className="animate-spin" /> : 'Verify OTP & Login'}
              </Button>
              <Button variant="link" onClick={() => setIsOtpSent(false)} className="w-full">
                Change phone number
              </Button>
            </form>
          </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

declare global {
  interface Window {
    recaptchaVerifier: RecaptchaVerifier;
  }
}
