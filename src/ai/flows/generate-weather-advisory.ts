
'use server';

/**
 * @fileOverview Generates a weather advisory for a specific district and stores it.
 * - generateWeatherAdvisory - Main function to trigger the advisory generation.
 * - generateWeatherAdvisoryFlow - The Genkit flow that orchestrates the process.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { fetchWeatherData } from '@/services/weather-service';
import { saveAdvisory } from '@/services/advisory-service';
import type { District } from '@/lib/tn-districts';

// No input schema needed as we pass the district object directly.
export async function generateWeatherAdvisory(district: District): Promise<void> {
  await generateWeatherAdvisoryFlow(district);
}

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
    inputSchema: z.custom<District>(),
  },
  async (district) => {
    console.log(`Generating advisory for ${district.name}...`);

    const weatherData = await fetchWeatherData(district.lat, district.lon);
    if (!weatherData) {
      console.error(`Could not fetch weather data for ${district.name}.`);
      return;
    }

    const { output } = await advisoryPrompt({
      districtName: district.name,
      weatherJson: JSON.stringify(weatherData),
    });

    if (!output?.advisory) {
      console.error(`AI failed to generate advisory for ${district.name}.`);
      return;
    }
    
    console.log(`Generated advisory for ${district.name}: ${output.advisory}`);

    await saveAdvisory({
      district: district.name,
      state: 'Tamil Nadu',
      source: 'OpenWeatherMap',
      raw_text: output.advisory,
      fetched_at: new Date(),
      status: 'pending',
    });
    
    console.log(`Successfully saved advisory for ${district.name}.`);
  }
);
