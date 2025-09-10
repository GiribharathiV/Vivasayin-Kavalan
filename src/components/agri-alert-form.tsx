"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Bot,
  Loader2,
  Newspaper,
  Languages,
  CornerDownRight,
  AlertTriangle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import {
  summarizeBulletin,
  SummarizeBulletinOutput,
} from "@/ai/flows/summarize-agri-bulletin";

const formSchema = z.object({
  rawText: z.string().min(50, {
    message: "Bulletin text must be at least 50 characters.",
  }),
  district: z.string().min(1, { message: "Please select a district." }),
  crop: z.string().min(1, { message: "Please select a crop." }),
});

const districts = ["Coimbatore", "Madurai", "Thanjavur", "Erode", "Salem"];
const crops = ["Paddy", "Sugarcane", "Cotton", "Turmeric", "Maize"];

export function AgriAlertForm() {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<SummarizeBulletinOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      rawText: "",
      district: "",
      crop: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setSummary(null);
    setError(null);
    try {
      const result = await summarizeBulletin(values);
      setSummary(result);
    } catch (e) {
      console.error(e);
      setError("Failed to generate summary. The AI service may be unavailable. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Newspaper className="text-primary" />
            <span>Create AI-Powered Alert</span>
          </CardTitle>
          <CardDescription>
            Enter the details below to generate a concise SMS alert in Tamil.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="rawText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agricultural Bulletin Text</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Paste the raw text from the agricultural bulletin here..."
                        className="min-h-[150px] resize-y"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      The AI will summarize this text into a concise SMS alert.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="district"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>District</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a district" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {districts.map((d) => (
                            <SelectItem key={d} value={d}>
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="crop"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Crop</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a crop" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {crops.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Bot className="mr-2 h-4 w-4" />
                    Generate Tamil SMS
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {(loading || summary || error) && (
        <div className="mt-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-shrink-0">
              <CornerDownRight className="h-6 w-6 text-primary" />
            </div>
            <Separator className="flex-grow" />
          </div>

          {loading && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-muted-foreground">
                  <Languages />
                  <span>AI Generated Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          )}

          {error && (
            <Card className="border-destructive bg-destructive/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertTriangle />
                  <span>Error</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-destructive">{error}</p>
              </CardContent>
            </Card>
          )}

          {summary && (
            <Card className="bg-primary/5 border-primary shadow-inner">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Languages />
                  <span>AI Generated Summary (Tamil)</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <blockquote className="text-lg font-medium font-headline leading-relaxed text-primary-foreground bg-primary p-4 rounded-md shadow">
                  {summary.summaryTa}
                </blockquote>
                <p className="text-sm text-muted-foreground mt-2">
                  Max 120 characters for SMS delivery.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
