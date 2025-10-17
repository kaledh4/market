"use server";

import { adjustM2GrowthImpact } from "@/ai/flows/adjust-m2-growth-impact";
import type { AdjustM2GrowthImpactInput } from "@/ai/flows/adjust-m2-growth-impact";

export async function getAdjustedM2Impact(input: AdjustM2GrowthImpactInput) {
    try {
        const result = await adjustM2GrowthImpact(input);
        return { success: true, data: result };
    } catch (error) {
        console.error("Error in getAdjustedM2Impact action:", error);
        return { success: false, error: "Failed to analyze impact. Please try again." };
    }
}
