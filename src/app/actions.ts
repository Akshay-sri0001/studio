'use server';

import { generateSummary, GenerateSummaryInput } from '@/ai/flows/generate-summary';
import { z } from 'zod';

const ActionResponseSchema = z.union([
  z.object({
    success: z.literal(true),
    summary: z.string(),
  }),
  z.object({
    success: z.literal(false),
    error: z.string(),
  }),
]);

type ActionResponse = z.infer<typeof ActionResponseSchema>;

export async function handleGenerateSummary(
  input: GenerateSummaryInput
): Promise<ActionResponse> {
  try {
    const result = await generateSummary(input);
    return { success: true, summary: result.summary };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to generate summary: ${errorMessage}` };
  }
}
