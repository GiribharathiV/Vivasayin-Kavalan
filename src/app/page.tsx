'use client';
import Image from "next/image";
import { Leaf, LogOut } from "lucide-react";
import { AgriAlertForm } from "@/components/agri-alert-form";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useAuth } from "@/context/auth-context";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";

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
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold font-headline text-primary">
              AI-Powered Agri Alert System
            </h2>
            <p className="mt-2 text-lg text-muted-foreground">
              Hello, {farmerData.name}! Generate a new alert below.
            </p>
          </div>

          {heroImage && (
            <div className="mb-8 rounded-lg overflow-hidden shadow-lg border">
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                width={1200}
                height={400}
                className="w-full object-cover"
                data-ai-hint={heroImage.imageHint}
                priority
              />
            </div>
          )}

          <AgriAlertForm />
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} AgriAlert AI. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
