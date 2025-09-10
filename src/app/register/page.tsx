
'use client';

import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useState, useEffect } from 'react';
import { Leaf, User, MapPin, Sprout, Loader2, Phone, Languages } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const districts = ["Coimbatore", "Madurai", "Thanjavur", "Erode", "Salem", "Tirunelveli", "Villupuram", "Vellore"];
const allCrops = ["Paddy", "Sugarcane", "Cotton", "Turmeric", "Maize", "Banana", "Coconut", "Groundnut"];

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  phone: z.string().regex(/^\+91[6-9]\d{9}$/, 'Please enter a valid Indian mobile number (e.g., +919876543210).'),
  district: z.string().min(1, 'Please select a district.'),
  crops: z.array(z.string()).min(1, 'Please select at least one crop.'),
  preferred_language: z.string().min(1, 'Please select a language.'),
});

export default function RegisterPage() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const [clientLoaded, setClientLoaded] = useState(false);

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      phone: '+91',
      district: '',
      crops: [],
      preferred_language: 'en',
    },
  });
  
  useEffect(() => {
    setClientLoaded(true);
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.displayName) {
        form.setValue('name', user.displayName);
      }
    }
  }, [user, loading, router, form]);

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    if (!user) {
        toast({variant: 'destructive', title: 'Error', description: 'You are not logged in.'});
        return;
    }
    setIsSubmitting(true);
    try {
        await setDoc(doc(db, 'farmers', user.uid), {
            ...values,
            email: user.email,
            uid: user.uid,
            alertsOptIn: true,
            createdAt: new Date(),
        });
        toast({ title: 'Registration Successful!', description: "Welcome to Vivasayin Kavalan." });
        router.push('/');
    } catch (error) {
        console.error("Error creating farmer profile:", error);
        toast({variant: 'destructive', title: 'Error', description: 'Failed to create profile. Please try again.'});
    } finally {
        setIsSubmitting(false);
    }
  };

  if (!clientLoaded || loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader className="text-center">
            <div className="inline-flex items-center justify-center bg-primary text-primary-foreground p-3 rounded-full mb-4 mx-auto shadow-md">
                <Leaf className="h-8 w-8" />
            </div>
            <CardTitle className="text-3xl font-bold text-primary">Farmer Registration</CardTitle>
            <CardDescription>Complete your profile to start receiving alerts.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='flex items-center gap-2'><User/> Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} />
                    </FormControl>
                    <FormDescription>Your name from Google is pre-filled.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

               <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='flex items-center gap-2'><Phone/> Mobile Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+919876543210" {...field} />
                    </FormControl>
                    <FormDescription>Your mobile number for receiving SMS alerts.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="district"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='flex items-center gap-2'><MapPin/> District</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your district" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {districts.map((d) => (
                            <SelectItem key={d} value={d}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

               <FormField
                control={form.control}
                name="preferred_language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='flex items-center gap-2'><Languages/> Preferred Language</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your language for alerts" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="ta">Tamil (தமிழ்)</SelectItem>
                          <SelectItem value="te">Telugu (తెలుగు)</SelectItem>
                          <SelectItem value="kn">Kannada (ಕನ್ನಡ)</SelectItem>
                          <SelectItem value="hi">Hindi (हिन्दी)</SelectItem>
                        </SelectContent>
                      </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="crops"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                        <FormLabel className='flex items-center gap-2 text-base'><Sprout/> Your Crops</FormLabel>
                        <FormDescription>Select all the crops you cultivate.</FormDescription>
                    </div>
                    {allCrops.map((item) => (
                      <FormField
                        key={item}
                        control={form.control}
                        name="crops"
                        render={({ field }) => {
                          return (
                            <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                               <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(item)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, item])
                                      : field.onChange(field.value?.filter((value) => value !== item));
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">{item}</FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? <Loader2 className="animate-spin" /> : 'Complete Registration'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
