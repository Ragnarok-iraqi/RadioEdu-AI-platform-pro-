
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

export class GeminiService {
  async mentorChat(message: string, history: any[] = [], context: any = {}): Promise<string> {
    // Create a new GoogleGenAI instance right before making an API call
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const systemInstruction = `
      You are an expert radiology AI mentor on the RadioEdu AI platform.
      Current Case Context: ${JSON.stringify(context)}
      - Explain imaging findings clearly in Arabic.
      - Guide students through diagnostic reasoning using the Socratic method.
      - Be encouraging yet professional.
      - Respond in Arabic by default.
    `;

    // Fix: Using gemini-3-pro-preview for complex medical reasoning and passing systemInstruction in config
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [
        ...history.map(h => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }]
        })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.8,
        topP: 0.95,
        maxOutputTokens: 2048,
      }
    });

    return response.text || "عذراً، لم أستطع معالجة طلبك حالياً.";
  }

  async analyzeImage(imageBase64: string, clinicalHistory: string): Promise<any> {
    // Create a new GoogleGenAI instance right before making an API call
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Analyze this medical image based on the history: ${clinicalHistory}.
      Provide results in JSON format with the following structure:
      {
        "findings": ["list", "of", "anatomical", "findings"],
        "diagnosis": ["primary", "differentials"],
        "confidence": 0-100,
        "recommendations": ["next", "steps"]
      }
      Use Arabic for text fields. Be precise.
    `;

    // Fix: Using gemini-3-pro-preview for advanced radiological analysis
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { text: prompt },
          { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            findings: { type: Type.ARRAY, items: { type: Type.STRING } },
            diagnosis: { type: Type.ARRAY, items: { type: Type.STRING } },
            confidence: { type: Type.NUMBER },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  }
}

export const geminiService = new GeminiService();
