'use server';

/**
 * @fileOverview Summarizes agricultural bulletins into concise Tamil SMS alerts.
 *
 * - summarizeBulletin - A function that summarizes the bulletin.
 * - SummarizeBulletinInput - The input type for the summarizeBulletin function.
 * - SummarizeBulletinOutput - The return type for the summarizeBulletin function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeBulletinInputSchema = z.object({
  rawText: z.string().describe('The raw text of the agricultural bulletin.'),
  district: z.string().describe('The district to which the bulletin applies.'),
  crop: z.string().describe('The crop to which the bulletin applies.'),
});
export type SummarizeBulletinInput = z.infer<typeof SummarizeBulletinInputSchema>;

const SummarizeBulletinOutputSchema = z.object({
  summaryTa: z
    .string()
    .describe('A concise Tamil SMS alert (max 120 chars) summarizing the bulletin.'),
});
export type SummarizeBulletinOutput = z.infer<typeof SummarizeBulletinOutputSchema>;

export async function summarizeBulletin(input: SummarizeBulletinInput): Promise<SummarizeBulletinOutput> {
  return summarizeBulletinFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeBulletinPrompt',
  input: {schema: SummarizeBulletinInputSchema},
  output: {schema: SummarizeBulletinOutputSchema},
  prompt: `You are an expert agricultural advisor specializing in creating SMS alerts for farmers in Tamil Nadu, India.

  Summarize the following agricultural bulletin into a concise Tamil SMS alert (maximum 120 characters) that is relevant to the specified district and crop.

  District: {{{district}}}
  Crop: {{{crop}}}
  Bulletin: {{{rawText}}}

  SMS Alert (Tamil, <= 120 characters):`,
});

const summarizeBulletinFlow = ai.defineFlow(
  {
    name: 'summarizeBulletinFlow',
    inputSchema: SummarizeBulletinInputSchema,
    outputSchema: SummarizeBulletinOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
