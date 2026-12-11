import "server-only";
import { GoogleGenAI } from "@google/genai";
import { serverEnv } from "@/server/env";

let client: GoogleGenAI | undefined;
export function geminiClient() {
  if (!serverEnv.GEMINI_API_KEY) throw new Error("Konfigurasi Gemini belum lengkap.");
  return client ??= new GoogleGenAI({ apiKey: serverEnv.GEMINI_API_KEY });
}
