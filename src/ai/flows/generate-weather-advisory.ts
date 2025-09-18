
'use server';

/**
 * @fileOverview Generates a weather advisory for a specific district and stores it.
 * - generateWeatherAdvisory - Main function to trigger the advisory generation.
 * - generateWeatherAdvisoryFlow - The Genkit flow that orchestrates the process.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { fetchWeatherData } from '@/services/weather-service';
import { updateAdvisory } from '@/services/advisory-service';
import type { District } from '@/lib/tn-districts';


export async function generateWeatherAdvisory(district: District, docId: string): Promise<void> {
  await generateWeatherAdvisoryFlow({ district, docId });
}

const FlowInputSchema = z.object({
    district: z.custom<District>(),
    docId: z.string(),
});

const WeatherAdvisoryPromptInputSchema = z.object({
  districtName: z.string(),
  weatherJson: z.string(),
});

const WeatherAdvisoryPromptOutputSchema = z.object({
  advisory: z.string().describe('A concise, actionable advisory sentence in English for farmers.'),
});

const advisoryPrompt = ai.definePrompt({
  name: 'weatherAdvisoryPrompt',
  input: { schema: WeatherAdvisoryPromptInputSchema },
  output: { schema: WeatherAdvisoryPromptOutputSchema },
  prompt: `
    You are an agricultural expert providing advice to farmers in Tamil Nadu, India.
    Based on the weather data for the district of {{{districtName}}}, generate a single, concise, and actionable advisory sentence in plain English.
    Focus on the most critical weather event (e.g., heavy rain, high heat, strong winds) and suggest a specific action.

    Example: "Heavy rainfall is expected in Salem; farmers should ensure proper drainage in fields to prevent waterlogging."
    
    Weather Data (JSON):
    {{{weatherJson}}}
  `,
});

const generateWeatherAdvisoryFlow = ai.defineFlow(
  {
    name: 'generateWeatherAdvisoryFlow',
    inputSchema: FlowInputSchema,
  },
  async ({ district, docId }) => {
    console.log(`[${district.name}] Starting generateWeatherAdvisoryFlow for doc ${docId}.`);
    try {
      console.log(`[${district.name}] Fetching weather data...`);
      const weatherData = await fetchWeatherData(district.lat, district.lon);
      
      if (!weatherData) {
        console.error(`[${district.name}] Could not fetch weather data. Aborting generation for this advisory.`);
        // Mark as processed with an error to prevent retries
        await updateAdvisory(docId, { status: 'processed', raw_text: 'ERROR: Weather data could not be fetched. Check API key.' });
        return;
      }
      console.log(`[${district.name}] Successfully fetched weather data.`);

      console.log(`[${district.name}] Calling advisoryPrompt...`);
      const { output } = await advisoryPrompt({
        districtName: district.name,
        weatherJson: JSON.stringify(weatherData),
      });

      if (!output?.advisory) {
        console.error(`[${district.name}] AI failed to generate advisory text. Aborting.`);
        await updateAdvisory(docId, { status: 'processed', raw_text: 'ERROR: AI failed to generate advisory text.' });
        return;
      }
      console.log(`[${district.name}] Generated advisory text: "${output.advisory}"`);

      const advisoryToUpdate = {
        raw_text: output.advisory,
        fetched_at: new Date(),
        status: 'pending' as const,
      };

      console.log(`[${district.name}] Preparing to update advisory ${docId}.`);
      await updateAdvisory(docId, advisoryToUpdate);
      console.log(`[${district.name}] Successfully updated advisory ${docId}.`);
      
    } catch (error) {
        console.error(`[${district.name}] An unexpected error occurred in generateWeatherAdvisoryFlow for doc ${docId}:`, error);
        // Attempt to mark as processed so it doesn't get retried indefinitely
        try {
            await updateAdvisory(docId, { status: 'processed', raw_text: 'ERROR: Flow encountered an unexpected failure.' });
        } catch (updateError) {
            console.error(`[${district.name}] FAILED TO UPDATE ADVISORY STATUS TO PROCESSED AFTER ERROR:`, updateError);
        }
    }
  }
);
