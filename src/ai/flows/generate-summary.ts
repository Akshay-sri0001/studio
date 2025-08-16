// This file holds the Genkit flow for generating a summary from a transcript and a custom prompt.

'use server';

/**
 * @fileOverview This file defines a Genkit flow that generates a summary from a given text transcript and a custom prompt.
 *
 * - generateSummary - The function to generate the summary.
 * - GenerateSummaryInput - The input type for the generateSummary function.
 * - GenerateSummaryOutput - The output type for the generateSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema
const GenerateSummaryInputSchema = z.object({
  transcript: z.string().describe('The text transcript to summarize.'),
  customPrompt: z.string().describe('Custom instructions for generating the summary.'),
});
export type GenerateSummaryInput = z.infer<typeof GenerateSummaryInputSchema>;

// Define the output schema
const GenerateSummaryOutputSchema = z.object({
  summary: z.string().describe('The generated summary.'),
});
export type GenerateSummaryOutput = z.infer<typeof GenerateSummaryOutputSchema>;

// Define the wrapper function
export async function generateSummary(input: GenerateSummaryInput): Promise<GenerateSummaryOutput> {
  return generateSummaryFlow(input);
}

// Define the prompt
const generateSummaryPrompt = ai.definePrompt({
  name: 'generateSummaryPrompt',
  input: {schema: GenerateSummaryInputSchema},
  output: {schema: GenerateSummaryOutputSchema},
  prompt: `Summarize the following transcript based on the given instructions.\n\nTranscript: {{{transcript}}}\n\nInstructions: {{{customPrompt}}}`,
});

// Define the flow
const generateSummaryFlow = ai.defineFlow(
  {
    name: 'generateSummaryFlow',
    inputSchema: GenerateSummaryInputSchema,
    outputSchema: GenerateSummaryOutputSchema,
  },
  async input => {
    const {output} = await generateSummaryPrompt(input);
    return output!;
  }
);
