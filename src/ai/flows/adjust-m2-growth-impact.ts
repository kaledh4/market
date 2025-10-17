'use server';
/**
 * @fileOverview A flow that adjusts the M2 money supply growth rate and calculates the impact on the aggregated market direction score.
 *
 * - adjustM2GrowthImpact - A function that handles the adjustment of M2 growth impact on market direction.
 * - AdjustM2GrowthImpactInput - The input type for the adjustM2GrowthImpact function.
 * - AdjustM2GrowthImpactOutput - The return type for the adjustM2GrowthImpact function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustM2GrowthImpactInputSchema = z.object({
  m2GrowthAdjustment: z
    .number()
    .describe("The adjustment to the M2 money supply growth rate, in percentage points."),
  equitiesScore: z
    .number()
    .describe("The current equities market score.").optional(),
 cryptoScore: z
    .number()
    .describe("The current crypto market score.").optional(),
  newsScore: z
    .number()
    .describe("The current news sentiment score.").optional(),
});

export type AdjustM2GrowthImpactInput = z.infer<typeof AdjustM2GrowthImpactInputSchema>;

const AdjustM2GrowthImpactOutputSchema = z.object({
  adjustedGlobalScore: z
    .number()
    .describe("The adjusted global market direction score after applying the M2 growth adjustment."),
  marketDirection: z
    .string()
    .describe("The market direction based on the adjusted global score (Bullish, Bearish, or Sideways)."),
  confidence: z.number().describe("The confidence score associated with market direction."),
});

export type AdjustM2GrowthImpactOutput = z.infer<typeof AdjustM2GrowthImpactOutputSchema>;

export async function adjustM2GrowthImpact(
  input: AdjustM2GrowthImpactInput
): Promise<AdjustM2GrowthImpactOutput> {
  return adjustM2GrowthImpactFlow(input);
}

const adjustM2GrowthImpactPrompt = ai.definePrompt({
  name: 'adjustM2GrowthImpactPrompt',
  input: {schema: AdjustM2GrowthImpactInputSchema},
  output: {schema: AdjustM2GrowthImpactOutputSchema},
  prompt: `You are an expert financial analyst. Given the current market scores and an adjustment to the M2 money supply growth rate, you will calculate the adjusted global market direction score and determine the resulting market direction and confidence.

Market Scores:
Equities: {{#if equitiesScore}}{{{equitiesScore}}}{{else}}0{{/if}}
Crypto: {{#if cryptoScore}}{{{cryptoScore}}}{{else}}0{{/if}}
News Sentiment: {{#if newsScore}}{{{newsScore}}}{{else}}0{{/if}}
M2 Growth Adjustment: {{{m2GrowthAdjustment}}}

First, calculate the adjusted global score based on these inputs. Assume the equities, crypto and news sentiment scores are weighted 0.5, 0.3, and 0.2 respectively. The M2 growth adjustment should be added to the global score.

Then, determine the market direction based on the following thresholds:
- Bullish: Global score >= 20
- Sideways: -20 < Global score < 20
- Bearish: Global score <= -20

Finally, provide a confidence score based on how strong the signal is. The further the global score is from 0, the higher the confidence should be. Return a value between 0 and 100.

Output the adjusted global score, the market direction, and the confidence score.  Make sure the output is valid JSON.

{
  "adjustedGlobalScore": "The adjusted global score",
  "marketDirection": "The market direction (Bullish, Bearish, or Sideways)",
  "confidence": "The confidence score"
}
`,
});

const adjustM2GrowthImpactFlow = ai.defineFlow(
  {
    name: 'adjustM2GrowthImpactFlow',
    inputSchema: AdjustM2GrowthImpactInputSchema,
    outputSchema: AdjustM2GrowthImpactOutputSchema,
  },
  async input => {
    const {output} = await adjustM2GrowthImpactPrompt(input);
    return output!;
  }
);
