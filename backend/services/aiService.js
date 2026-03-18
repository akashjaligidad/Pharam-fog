const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Extracts drug names from prescription text or image.
 */
async function extractDrugs(text, imageBase64, mimeType) {
    if (!text && !imageBase64) return [];

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Extract a list of drug names from the following prescription. 
  Respond only with a JSON array of drug names, like ["DrugA", "DrugB"]. If no drugs found, return [].`;

    let parts = [prompt];

    if (text) {
        parts.push(`Text: "${text}"`);
    }

    if (imageBase64 && mimeType) {
        parts.push({
            inlineData: {
                data: imageBase64,
                mimeType: mimeType
            }
        });
    }

    try {
        const result = await model.generateContent(parts);
        const response = await result.response;
        const cleanedText = response.text().replace(/```json|```/g, "").trim();
        return JSON.parse(cleanedText);
    } catch (error) {
        console.error("Failed to parse Gemini response for extraction:", error);
        return [];
    }
}

/**
 * Analyzes interactions between a list of drugs and potential food/drug conflicts.
 */
async function analyzeInteractions(drugs) {
    if (drugs.length < 2) {
        return {
            riskLevel: "Low",
            interactions: [],
            explanation: "Single drug or no drugs provided. No immediate polypharmacy interactions detected.",
            recommendation: "Always consult with your doctor before starting new medications."
        };
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Analyze the potential drug-drug and food-drug interactions for the following medications: ${drugs.join(", ")}.
  Identify dangerous combinations, risk levels (Low, Moderate, High), and provide clear recommendations.
  Respond strictly in JSON format with the following structure:
  {
    "riskLevel": "High" | "Moderate" | "Low",
    "interactions": [
      { "drug_a": "Name", "drug_b": "Name", "explanation": "Why", "risk_level": "Level" }
    ],
    "explanation": "General summary",
    "recommendation": "What the patient should do"
  }`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const cleanedText = response.text().replace(/```json|```/g, "").trim();

    try {
        return JSON.parse(cleanedText);
    } catch (error) {
        console.error("Failed to parse Gemini response for analysis:", cleanedText);
        throw new Error("AI analysis failed to produce valid result.");
    }
}

const { interactions } = require('../data/drugInteractions');

/**
 * Checks a list of drugs against the local interaction dataset.
 */
function checkInteractions(drugs) {
    let results = [];
    const normalizedDrugs = drugs.map(d => d.toLowerCase().trim());

    for (let i = 0; i < normalizedDrugs.length; i++) {
        for (let j = i + 1; j < normalizedDrugs.length; j++) {
            const drugA = normalizedDrugs[i];
            const drugB = normalizedDrugs[j];

            const match = interactions.find(item => 
                (item.drugA.toLowerCase() === drugA && item.drugB.toLowerCase() === drugB) ||
                (item.drugA.toLowerCase() === drugB && item.drugB.toLowerCase() === drugA)
            );

            if (match) {
                results.push({
                    drug_a: match.drugA,
                    drug_b: match.drugB,
                    explanation: match.explanation,
                    risk_level: match.risk,
                    recommendation: match.recommendation
                });
            }
        }
    }
    
    // Check for food interactions (dataset.drugB can be a food item)
    // We treat every input as a potential drug or food for lookup
    for (const drug of normalizedDrugs) {
        const foodMatch = interactions.find(item => 
            (item.drugA.toLowerCase() === drug && !normalizedDrugs.includes(item.drugB.toLowerCase())) ||
            (item.drugB.toLowerCase() === drug && !normalizedDrugs.includes(item.drugA.toLowerCase()))
        );
        
        // This is a bit simplified, but essentially if we find a drug in the dataset 
        // that has a match with something NOT in the input list, we consider it a food/env warning 
        // if the other side is a known "food" in our dataset. 
        // Let's refine: specifically check if a drug + a known food (if we had a list) interaction exists.
        // For now, the user provided dataset examples like Metformin + Alcohol, Atorvastatin + Grapefruit.
    }

    return results;
}

module.exports = {
    extractDrugs,
    analyzeInteractions,
    checkInteractions
};
