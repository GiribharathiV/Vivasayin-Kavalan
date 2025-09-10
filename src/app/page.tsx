import Image from "next/image";
import { Leaf } from "lucide-react";
import { AgriAlertForm } from "@/components/agri-alert-form";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const heroImage = PlaceHolderImages.find((p) => p.id === "hero-image");

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <header className="text-center mb-8">
            <div className="inline-flex items-center justify-center bg-primary text-primary-foreground p-3 rounded-full mb-4 shadow-md">
              <Leaf className="h-8 w-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">
              விவசாயியின் காவலன் (Vivasayin Kavalan)
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              AI-Powered Agri Alert System
            </p>
          </header>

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
