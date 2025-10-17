'use server';

/**
 * @fileOverview Summarizes the top market risks based on news headlines and macro indicators.
 *
 * - summarizeMarketRisks - A function that summarizes market risks.
 * - SummarizeMarketRisksInput - The input type for the summarizeMarketRisks function.
 * - SummarizeMarketRisksOutput - The return type for the summarizeMarketRisks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeMarketRisksInputSchema = z.object({
  newsHeadlines: z.array(z.string()).describe('A list of recent news headlines.'),
  m2Growth: z.number().describe('The M2 money supply growth rate.'),
  volatility: z.number().describe('Market volatility as a percentage.'),
});
export type SummarizeMarketRisksInput = z.infer<typeof SummarizeMarketRisksInputSchema>;

const SummarizeMarketRisksOutputSchema = z.object({
  risks: z.string().describe('A summary of the top market risks.'),
});
export type SummarizeMarketRisksOutput = z.infer<typeof SummarizeMarketRisksOutputSchema>;

export async function summarizeMarketRisks(input: SummarizeMarketRisksInput): Promise<SummarizeMarketRisksOutput> {
  return summarizeMarketRisksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeMarketRisksPrompt',
  input: {schema: SummarizeMarketRisksInputSchema},
  output: {schema: SummarizeMarketRisksOutputSchema},
  prompt: `You are an expert financial analyst. Summarize the top market risks based on the following information:\n\nNews Headlines: {{{newsHeadlines}}}\nM2 Growth: {{{m2Growth}}}%\nVolatility: {{{volatility}}}%\n\nProvide a concise summary of the major risks to the market.`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  },
});

const summarizeMarketRisksFlow = ai.defineFlow(
  {
    name: 'summarizeMarketRisksFlow',
    inputSchema: SummarizeMarketRisksInputSchema,
    outputSchema: SummarizeMarketRisksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
