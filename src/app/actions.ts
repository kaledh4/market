"use server";

import { analyzeMarketSentiment } from "@/ai/flows/analyze-market-sentiment";
import type { AnalyzeMarketSentimentInput } from "@/ai/flows/analyze-market-sentiment";

import { getMarketAnalysis } from "@/ai/flows/get-market-analysis";
import type { GetMarketAnalysisInput } from "@/ai/flows/get-market-analysis";

export async function getSentiment(input: AnalyzeMarketSentimentInput) {
    try {
        const result = await analyzeMarketSentiment(input);
        return { success: true, data: result };
    } catch (error) {
        console.error("Error in getSentiment action:", error);
        return { success: false, error: "Failed to analyze sentiment. Please try again." };
    }
}

export async function getAnalysis(input: GetMarketAnalysisInput) {
    try {
        const result = await getMarketAnalysis(input);
        return { success: true, data: result };
    } catch (error) {
        console.error("Error in getAnalysis action:", error);
        return { success: false, error: "Failed to get market analysis. Please try again." };
    }
}
