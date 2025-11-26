import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ID_VERIFICATION_PROMPT } from '../constants';
import { VerificationResult } from '../types';

const apiKey = process.env.API_KEY;

// Define the response schema strictly to ensure reliable JSON parsing
const verificationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    isReal: { type: Type.BOOLEAN },
    confidenceScore: { type: Type.NUMBER },
    frontDetails: {
      type: Type.OBJECT,
      properties: {
        fullName: { type: Type.STRING },
        registerNumber: { type: Type.STRING },
        departmentName: { type: Type.STRING },
        expirationDate: { type: Type.STRING },
      },
      required: ["fullName", "registerNumber", "departmentName"],
    },
    barcodeDetails: {
      type: Type.OBJECT,
      properties: {
        fullName: { type: Type.STRING },
        registerNumber: { type: Type.STRING },
        departmentName: { type: Type.STRING },
        expirationDate: { type: Type.STRING },
      },
    },
    matchStatus: {
      type: Type.OBJECT,
      properties: {
        nameMatch: { type: Type.BOOLEAN },
        registerNumberMatch: { type: Type.BOOLEAN },
        departmentMatch: { type: Type.BOOLEAN },
      },
      required: ["nameMatch", "registerNumberMatch", "departmentMatch"],
    },
    securityAnalysis: {
      type: Type.OBJECT,
      properties: {
        fontsOk: { type: Type.BOOLEAN },
        layoutOk: { type: Type.BOOLEAN },
        barcodeReadable: { type: Type.BOOLEAN },
        tamperingDetected: { type: Type.BOOLEAN },
      },
      required: ["fontsOk", "layoutOk", "barcodeReadable", "tamperingDetected"],
    },
    summary: { type: Type.STRING },
    flaggedIssues: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    "isReal",
    "confidenceScore",
    "frontDetails",
    "barcodeDetails",
    "matchStatus",
    "securityAnalysis",
    "summary",
    "flaggedIssues",
  ],
};

export const verifyIdCard = async (
  frontImageBase64: string,
  backImageBase64: string
): Promise<VerificationResult> => {
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    // Clean base64 strings if they contain headers
    const cleanFront = frontImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");
    const cleanBack = backImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { text: ID_VERIFICATION_PROMPT },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanFront,
            },
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBack,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: verificationSchema,
        temperature: 0.1, // Low temperature for analytical precision
      },
    });

    const resultText = response.text;
    if (!resultText) {
        throw new Error("No response from AI model");
    }

    const data = JSON.parse(resultText) as VerificationResult;
    return data;

  } catch (error) {
    console.error("Gemini Verification Error:", error);
    throw error;
  }
};