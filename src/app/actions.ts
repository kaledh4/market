"use server";

import { analyzeMarketSentiment } from "@/ai/flows/analyze-market-sentiment";
import type { AnalyzeMarketSentimentInput } from "@/ai/flows/analyze-market-sentiment";

export async function getMarketSentiment(input: AnalyzeMarketSentimentInput) {
    try {
        const result = await analyzeMarketSentiment(input);
        return { success: true, data: result };
    } catch (error) {
        console.error("Error in getMarketSentiment action:", error);
        return { success: false, error: "Failed to analyze sentiment. Please try again." };
    }
}
