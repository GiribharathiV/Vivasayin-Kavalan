
'use server';

/**
 * @fileOverview Processes a raw advisory, summarizing and translating it into multiple languages.
 * - processAdvisory - Main function to trigger the advisory processing.
 * - processAdvisoryFlow - The Genkit flow that orchestrates the AI-powered processing.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { Advisory } from '@/services/advisory-service';
import { saveProcessedAdvisory } from '@/services/processed-advisory-service';

export async function processAdvisory(advisory: Advisory & { id: string }): Promise<void> {
  await processAdvisoryFlow(advisory);
}

const ProcessAdvisoryInputSchema = z.object({
  district: z.string(),
  rawText: z.string(),
});

const ProcessAdvisoryOutputSchema = z.object({
  en: z.string().describe('A concise, polite, and actionable summary in English.'),
  ta: z.string().describe('The accurate Tamil translation of the English summary.'),
  te: z.string().describe('The accurate Telugu translation of the English summary.'),
  kn: z.string().describe('The accurate Kannada translation of the English summary.'),
  hi: z.string().describe('The accurate Hindi translation of the English summary.'),
});

const advisoryProcessorPrompt = ai.definePrompt({
  name: 'advisoryProcessorPrompt',
  input: { schema: ProcessAdvisoryInputSchema },
  output: { schema: ProcessAdvisoryOutputSchema },
  prompt: `
    You are an expert agricultural advisor. Your task is to process a raw weather advisory for the district of {{{district}}} in Tamil Nadu, India.
    
    1.  Summarize the following raw text into 1-2 short, clear, and actionable sentences in English.
    2.  The tone should be polite and helpful.
    3.  Translate the final English summary accurately into Tamil (ta), Telugu (te), Kannada (kn), and Hindi (hi).

    Raw Advisory Text:
    "{{{rawText}}}"

    Provide the output as a JSON object with the specified language keys.
  `,
});

const processAdvisoryFlow = ai.defineFlow(
  {
    name: 'processAdvisoryFlow',
    inputSchema: z.custom<Advisory & { id: string }>(),
  },
  async (advisory) => {
    console.log(`Processing advisory for ${advisory.district}...`);

    const { output } = await advisoryProcessorPrompt({
      district: advisory.district,
      rawText: advisory.raw_text,
    });

    if (!output) {
      console.error(`AI failed to process advisory for ${advisory.district}.`);
      return;
    }

    await saveProcessedAdvisory({
      raw_advisory_id: advisory.id,
      district: advisory.district,
      state: advisory.state,
      summary: output,
      created_at: new Date(),
      status: 'ready',
    });

    console.log(`Successfully processed and saved advisory for ${advisory.district}.`);
  }
);
