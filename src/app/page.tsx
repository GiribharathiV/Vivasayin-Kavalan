'use client';
import Image from "next/image";
import { Leaf, LogOut, MapPin, Sprout, CloudSun, Bell, ShieldCheck } from "lucide-react";
import { AgriAlertForm } from "@/components/agri-alert-form";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useAuth } from "@/context/auth-context";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';

export default function Home() {
  const heroImage = PlaceHolderImages.find((p) => p.id === "hero-image");
  const { user, farmerData } = useAuth();

  if (!user || !farmerData) {
    return null; // Or a loading spinner, this is handled in AuthProvider
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-primary shadow-md">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Leaf className="h-8 w-8 text-primary-foreground" />
            <h1 className="text-2xl font-bold text-primary-foreground hidden sm:block">
              விவசாயியின் காவலன்
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Button asChild variant="secondary">
                <Link href="/admin">
                    <ShieldCheck/>
                    Admin Dashboard
                </Link>
            </Button>
            <span className="text-primary-foreground hidden md:block">Welcome, {farmerData.name}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => auth.signOut()}
              className="text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground"
            >
              <LogOut />
              <span className="sr-only">Logout</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-bold font-headline text-primary">
              Farmer Dashboard
            </h2>
            <p className="mt-2 text-lg text-muted-foreground">
              Hello, {farmerData.name}! Here's your agricultural summary.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CloudSun className="text-accent"/>
                    Weather Today
                </CardTitle>
                 <CardDescription>
                  Live weather for {farmerData.district}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-center text-muted-foreground py-8">
                    (Weather data coming soon)
                </p>
              </CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                    <Bell className="text-destructive"/>
                    Latest Alert
                </CardTitle>
                <CardDescription>
                  Latest critical alert for {farmerData.district}
                </CardDescription>
              </CardHeader>
              <CardContent>
                 <p className="text-center text-muted-foreground py-8">
                    (Latest alert display coming soon)
                </p>
              </CardContent>
            </Card>
          </div>
          
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><MapPin className="text-primary"/> Your District</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-2xl font-bold">{farmerData.district}</p>
                </CardContent>
             </Card>
              <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Sprout className="text-primary"/> Your Crops</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                    {farmerData.crops.map((crop: string) => (
                        <Badge key={crop} variant="secondary" className="text-lg">{crop}</Badge>
                    ))}
                </CardContent>
             </Card>
          </div>


          <Card className="bg-card/50">
             <CardHeader>
                <CardTitle className="text-2xl font-bold font-headline text-primary">Create a New Alert</CardTitle>
                 <CardDescription>
                  Use the form below to generate a new SMS alert for a district and crop.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <AgriAlertForm />
            </CardContent>
          </Card>

        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} Vivasayin Kavalan. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
