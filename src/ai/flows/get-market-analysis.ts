'use server';

/**
 * @fileOverview Provides a unified AI analysis of the market state.
 *
 * - getMarketAnalysis - A function that synthesizes various market data points into a coherent narrative.
 * - GetMarketAnalysisInput - The input type for the getMarketAnalysis function.
 * - GetMarketAnalysisOutput - The return type for the getMarketAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { BucketScore, MarketDirection } from '@/lib/types';


const GetMarketAnalysisInputSchema = z.object({
    marketDirection: z.custom<MarketDirection>(),
    globalScore: z.number().describe("The final aggregated market score, from -100 (very bearish) to 100 (very bullish)."),
    scoresByBucket: z.object({
        equities: z.custom<BucketScore>(),
        crypto: z.custom<BucketScore>(),
        gold: z.custom<BucketScore>(),
    }).describe("The individual scores for each asset class."),
    averageVolatility: z.number().describe("The average annualized volatility across all assets, treated as a macro risk indicator."),
    newsHeadlines: z.array(z.string()).describe("A list of recent financial news headlines."),
    newsSentiment: z.object({
        score: z.number().describe("A score from -1 (very negative) to 1 (very positive)."),
        label: z.string().describe("A label for the sentiment (e.g., 'Positive', 'Negative', 'Neutral').")
    }).describe("The overall sentiment from the news headlines."),
    // m2Growth is deprecated but kept in the schema to avoid breaking changes if old clients call it.
    m2Growth: z.number().optional().describe("DEPRECATED: This field is no longer used."),
});
export type GetMarketAnalysisInput = z.infer<typeof GetMarketAnalysisInputSchema>;

const GetMarketAnalysisOutputSchema = z.object({
  analysis: z.string().describe('A concise, insightful paragraph summarizing the market state. It must explain the "why" behind the market direction, especially if there are conflicting signals (e.g., positive news but a bearish outlook).'),
});
export type GetMarketAnalysisOutput = z.infer<typeof GetMarketAnalysisOutputSchema>;

export async function getMarketAnalysis(input: GetMarketAnalysisInput): Promise<GetMarketAnalysisOutput> {
  return getMarketAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getMarketAnalysisPrompt',
  input: {schema: GetMarketAnalysisInputSchema},
  output: {schema: GetMarketAnalysisOutputSchema},
  prompt: `You are an expert financial analyst providing a summary for a market dashboard. Your task is to synthesize the provided data into a single, coherent paragraph.

Your analysis must explain the final "Market Direction". Do not just state the data; interpret it.

Crucially, if there are conflicting signals (e.g., news sentiment is 'Positive' but the overall direction is 'Bearish'), you MUST address this contradiction directly and explain the reasoning. For example, you might state that while breaking news is positive, it is being outweighed by strong negative technical trends or high market-wide risk shown by volatility.

Here is the data:
- Final Market Direction: {{{marketDirection}}} (Global Score: {{{globalScore}}})
- News Sentiment: {{{newsSentiment.label}}} (Score: {{{newsSentiment.score}}})
- Asset Scores:
  - Equities (S&P 500): {{scoresByBucket.equities.score}} (Trend: {{scoresByBucket.equities.trend}}, Momentum: {{scoresByBucket.equities.momentum}})
  - Crypto (BTC): {{scoresByBucket.crypto.score}} (Trend: {{scoresByBucket.crypto.trend}}, Momentum: {{scoresByBucket.crypto.momentum}})
  - Gold: {{scoresByBucket.gold.score}} (Trend: {{scoresByBucket.gold.trend}}, Momentum: {{scoresByBucket.gold.momentum}})
- Market Risk Indicator: Average Volatility is {{{averageVolatility}}}%. (Higher volatility implies higher risk and pushes the score down).

Based on this data, provide your concise analysis as a single paragraph.`,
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

const getMarketAnalysisFlow = ai.defineFlow(
  {
    name: 'getMarketAnalysisFlow',
    inputSchema: GetMarketAnalysisInputSchema,
    outputSchema: GetMarketAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
