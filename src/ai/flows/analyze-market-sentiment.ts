'use server';

/**
 * @fileOverview This flow analyzes news headlines related to tracked assets to provide an overall sentiment score.
 *
 * - analyzeMarketSentiment - A function that analyzes market sentiment from news headlines.
 * - AnalyzeMarketSentimentInput - The input type for the analyzeMarketSentiment function.
 * - AnalyzeMarketSentimentOutput - The return type for the analyzeMarketSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMarketSentimentInputSchema = z.object({
  newsHeadlines: z
    .array(z.string())
    .describe('An array of news headlines related to the tracked assets.'),
});
export type AnalyzeMarketSentimentInput = z.infer<
  typeof AnalyzeMarketSentimentInputSchema
>;

const AnalyzeMarketSentimentOutputSchema = z.object({
  overallSentimentScore: z
    .number()
    .describe(
      'The overall sentiment score, ranging from -1 (negative) to 1 (positive), indicating the market sentiment.'
    ),
  sentimentBreakdown: z
    .record(z.number())
    .describe(
      'A breakdown of sentiment scores for each asset, where keys are asset names and values are sentiment scores.'
    ),
});
export type AnalyzeMarketSentimentOutput = z.infer<
  typeof AnalyzeMarketSentimentOutputSchema
>;

export async function analyzeMarketSentiment(
  input: AnalyzeMarketSentimentInput
): Promise<AnalyzeMarketSentimentOutput> {
  return analyzeMarketSentimentFlow(input);
}

const analyzeSentimentPrompt = ai.definePrompt({
  name: 'analyzeSentimentPrompt',
  input: {schema: AnalyzeMarketSentimentInputSchema},
  output: {schema: AnalyzeMarketSentimentOutputSchema},
  prompt: `You are an AI assistant specialized in analyzing financial news sentiment.\n\n  Given the following news headlines, determine the overall market sentiment and a breakdown of sentiment for each mentioned asset.\n\n  News Headlines:\n  {{#each newsHeadlines}}- {{{this}}}\n  {{/each}}\n\n  Provide the overall sentiment score ranging from -1 (negative) to 1 (positive), and a sentiment breakdown for each asset.\n\n  Ensure that the sentiment scores accurately reflect the emotional tone of the news headlines.\n\n  Output the sentiment score and breakdown in JSON format.\n  `,
});

const analyzeMarketSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeMarketSentimentFlow',
    inputSchema: AnalyzeMarketSentimentInputSchema,
    outputSchema: AnalyzeMarketSentimentOutputSchema,
  },
  async input => {
    const {output} = await analyzeSentimentPrompt(input);
    return output!;
  }
);
