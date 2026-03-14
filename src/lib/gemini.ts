import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface CeoData {
  companyName: string;
  ceoFullName: string;
  ceoFirstName: string;
  industry: string;
  website?: string;
  linkedin?: string;
  email?: string;
  error?: string;
}

export async function findCeo(companyNameOrDomain: string): Promise<CeoData> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the current CEO of the company associated with "${companyNameOrDomain}". (This might be a company name or a website domain like tripleepartners.com). Return the data in JSON format. If you cannot find the company or the CEO, provide an error message in the "error" field.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companyName: { type: Type.STRING, description: "The official name of the company" },
            ceoFullName: { type: Type.STRING, description: "The full name of the CEO" },
            ceoFirstName: { type: Type.STRING, description: "The first name of the CEO" },
            industry: { type: Type.STRING, description: "The primary industry of the company" },
            website: { type: Type.STRING, description: "The official website URL of the company" },
            linkedin: { type: Type.STRING, description: "The LinkedIn profile URL of the CEO (if publicly known, otherwise omit)" },
            email: { type: Type.STRING, description: "The public business email of the CEO (if publicly known, otherwise omit)" },
            error: { type: Type.STRING, description: "Error message if the company or CEO cannot be found" }
          },
          required: ["companyName", "ceoFullName", "ceoFirstName", "industry"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from AI");
    }

    const data = JSON.parse(text) as CeoData;
    return data;
  } catch (err: any) {
    console.error("Error finding CEO:", err);
    return {
      companyName: companyNameOrDomain,
      ceoFullName: "",
      ceoFirstName: "",
      industry: "",
      error: err.message || "An unexpected error occurred while searching."
    };
  }
}
