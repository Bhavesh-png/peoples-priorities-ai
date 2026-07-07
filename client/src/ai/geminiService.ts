/**
 * AI Service (Switched to NVIDIA NIM API)
 * Handles all AI operations: text analysis, vision, embeddings, summarisation, translation, and chat.
 */

import { NVIDIA_API_KEY } from '@/config';
import { fileToBase64, detectScriptLanguage } from '@/utils';
import type { AIAnalysis, Category, UrgencyLevel, SentimentType } from '@/types';

const NVIDIA_BASE = 'https://integrate.api.nvidia.com/v1';
const MODEL_TEXT = 'meta/llama-3.1-70b-instruct';
const MODEL_VISION = 'meta/llama-3.2-90b-vision-instruct';
const EMBEDDING_MODEL = 'nvidia/nv-embedqa-e5-v5';

// ── Generic NVIDIA request ──────────────────────────────────
async function nvidiaRequest(
  model: string,
  messages: Array<{ role: string; content: string | any[] }>,
  temperature = 0.2,
  max_tokens = 2048
): Promise<string> {
  const res = await fetch(`${NVIDIA_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${NVIDIA_API_KEY}`
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`NVIDIA API error ${res.status}: ${err}`);
  }
  const data = await res.json() as { choices: Array<{ message: { content: string } }> };
  return data.choices?.[0]?.message?.content ?? '';
}

// ── Text completion ─────────────────────────────────────────
async function generateText(prompt: string): Promise<string> {
  return nvidiaRequest(MODEL_TEXT, [{ role: 'user', content: prompt }]);
}

// ── JSON completion (with parsing) ──────────────────────────
async function generateJSON<T>(prompt: string): Promise<T> {
  const raw = await generateText(prompt + '\n\nRespond with ONLY valid JSON, no markdown code blocks.');
  try {
    // Strip markdown fences if present
    const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned) as T;
  } catch {
    console.error('JSON parse failed, raw:', raw);
    throw new Error('AI returned invalid JSON');
  }
}

// ─────────────────────────────────────────────────────────────
// 1. ANALYSE SUGGESTION TEXT
// ─────────────────────────────────────────────────────────────
export interface SuggestionAnalysis {
  extractedProblem: string;
  extractedLocation: string;
  category: Category;
  urgency: UrgencyLevel;
  estimatedBeneficiaries: number;
  keywords: string[];
  shortSummary: string;
  detailedSummary: string;
  sentiment: SentimentType;
  priorityScore: number;
  fakeProbability: number;
  confidence: number;
  translatedText: string;
  originalLanguage: string;
}

export async function analyseSuggestion(
  text: string,
  village: string,
  district: string
): Promise<SuggestionAnalysis> {
  const detectedLang = detectScriptLanguage(text);
  const prompt = `
You are an AI assistant for a civic engagement platform in India. Analyse this citizen suggestion:

TEXT: "${text}"
VILLAGE: "${village}"
DISTRICT: "${district}"

Return JSON with these exact fields:
{
  "extractedProblem": "Clear 1-sentence problem statement in English",
  "extractedLocation": "Specific location mentioned or '${village}, ${district}'",
  "category": one of [roads, water_supply, electricity, schools, hospitals, women_safety, skill_development, agriculture, internet, public_transport, waste_management, environment, sports, employment, housing, others],
  "urgency": one of [low, medium, high, critical],
  "estimatedBeneficiaries": integer number of people likely affected,
  "keywords": ["3-6", "relevant", "English", "keywords"],
  "shortSummary": "2-sentence summary in English",
  "detailedSummary": "3-4 sentence detailed analysis in English",
  "sentiment": one of [positive, neutral, negative, urgent],
  "priorityScore": integer 0-100 based on urgency and impact,
  "fakeProbability": float 0.0-1.0 (0=genuine, 1=likely fake/spam),
  "confidence": float 0.0-1.0 (AI confidence in analysis),
  "translatedText": "English translation if not English, else original text",
  "originalLanguage": "${detectedLang}"
}`;

  return generateJSON<SuggestionAnalysis>(prompt);
}

// ─────────────────────────────────────────────────────────────
// 2. IMAGE ANALYSIS (Vision)
// ─────────────────────────────────────────────────────────────
export interface ImageAnalysis {
  detectedIssues: string[];
  severity: UrgencyLevel;
  description: string;
  recommendations: string[];
  category: Category;
  confidence: number;
}

export async function analyseImage(imageFile: File): Promise<ImageAnalysis> {
  const base64 = await fileToBase64(imageFile);
  const mimeType = imageFile.type;
  // Ensure base64 prefix is present
  const dataUrl = `data:${mimeType};base64,${base64}`;

  const prompt = `You are a civic infrastructure analyst. Analyse this image for development issues.
Return JSON:
{
  "detectedIssues": ["list of specific issues found"],
  "severity": one of [low, medium, high, critical],
  "description": "2-3 sentence objective description of what you see",
  "recommendations": ["actionable recommendations"],
  "category": one of [roads, water_supply, electricity, schools, hospitals, women_safety, waste_management, environment, housing, others],
  "confidence": float 0.0-1.0
}
If image is not related to civic issues, set severity: "low", detectedIssues: ["No civic issue detected"].
Respond with ONLY valid JSON.`;

  const messages = [
    {
      role: 'user',
      content: [
        { type: 'text', text: prompt },
        { type: 'image_url', image_url: { url: dataUrl } }
      ]
    }
  ];

  const raw = await nvidiaRequest(MODEL_VISION, messages, 0.1, 1024);
  const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned) as ImageAnalysis;
}

// ─────────────────────────────────────────────────────────────
// 3. SPEECH TO TEXT
// ─────────────────────────────────────────────────────────────
export async function transcribeAudio(audioBlob: Blob): Promise<{ transcript: string; language: string }> {
  // Currently NVIDIA NIM API doesn't support direct whisper on this endpoint shape.
  // Using a mock transcription for the hackathon for NVIDIA.
  console.log("Mocking audio transcription for NVIDIA API");
  return { transcript: "This is a simulated audio transcription from the NVIDIA AI integration.", language: "en" };
}

// ─────────────────────────────────────────────────────────────
// 4. EMBEDDINGS (for duplicate detection)
// ─────────────────────────────────────────────────────────────
export async function getEmbedding(text: string): Promise<number[]> {
  const res = await fetch(`${NVIDIA_BASE}/embeddings`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${NVIDIA_API_KEY}`
    },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      input: text,
      input_type: "query",
      encoding_format: "float"
    }),
  });
  if (!res.ok) throw new Error(`Embedding API error: ${res.status}`);
  const data = await res.json() as { data: Array<{ embedding: number[] }> };
  return data.data[0].embedding;
}

/** Cosine similarity between two vectors */
export function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((s, ai, i) => s + ai * b[i], 0);
  const magA = Math.sqrt(a.reduce((s, ai) => s + ai * ai, 0));
  const magB = Math.sqrt(b.reduce((s, bi) => s + bi * bi, 0));
  return magA && magB ? dot / (magA * magB) : 0;
}

// ─────────────────────────────────────────────────────────────
// 5. PRIORITY RECOMMENDATIONS (Development Planner)
// ─────────────────────────────────────────────────────────────
export interface ProjectRecommendation {
  rank: number;
  title: string;
  category: Category;
  description: string;
  budgetEstimateMin: number;
  budgetEstimateMax: number;
  timeline: string;
  expectedImpact: string;
  estimatedBeneficiaries: number;
  whySelected: string;
  alternativeSolutions: string[];
  riskAnalysis: string;
  priorityScore: number;
}

export async function generateProjectRecommendations(
  topIssues: Array<{ category: string; count: number; village: string }>,
  constituency: string,
  population: number
): Promise<ProjectRecommendation[]> {
  const prompt = `
You are a government development planner for ${constituency} constituency (population: ${population.toLocaleString()}).

Top citizen-reported issues:
${topIssues.map((i, idx) => `${idx + 1}. ${i.category}: ${i.count} requests from ${i.village}`).join('\n')}

Generate top 10 prioritised development projects as JSON array:
[{
  "rank": 1,
  "title": "Project title",
  "category": "category_name",
  "description": "Detailed project description",
  "budgetEstimateMin": 5000000,
  "budgetEstimateMax": 10000000,
  "timeline": "6-12 months",
  "expectedImpact": "What will improve",
  "estimatedBeneficiaries": 5000,
  "whySelected": "Data-driven reasoning",
  "alternativeSolutions": ["Alt 1", "Alt 2"],
  "riskAnalysis": "Key risks and mitigations",
  "priorityScore": 87
}]`;

  return generateJSON<ProjectRecommendation[]>(prompt);
}

// ─────────────────────────────────────────────────────────────
// 6. AI CHAT ASSISTANT
// ─────────────────────────────────────────────────────────────
export interface ChatContext {
  totalRequests: number;
  topCategory: string;
  topVillage: string;
  constituency: string;
  recentIssues: string[];
}

export async function chatWithAI(
  message: string,
  history: Array<{ role: 'user' | 'model'; text: string }>,
  context: ChatContext
): Promise<string> {
  const systemContext = `
You are an AI assistant for the People's Priorities AI platform serving ${context.constituency} constituency.
Key data: ${context.totalRequests} total citizen requests, top issue: ${context.topCategory},
most active village: ${context.topVillage}.
Recent issues: ${context.recentIssues.join(', ')}.
Answer questions about development priorities, government schemes, and citizen needs.
Be concise, helpful, and data-driven. Respond in the same language the user writes in.`;

  const messages = [
    { role: 'system', content: systemContext },
    ...history.map(h => ({ role: h.role === 'model' ? 'assistant' : 'user', content: h.text })),
    { role: 'user', content: message },
  ];

  return nvidiaRequest(MODEL_TEXT, messages, 0.7, 1024);
}

// ─────────────────────────────────────────────────────────────
// 7. TRANSLATION
// ─────────────────────────────────────────────────────────────
export async function translateText(text: string, targetLang = 'en'): Promise<string> {
  if (!text.trim()) return text;
  const langNames: Record<string, string> = {
    en: 'English', hi: 'Hindi', mr: 'Marathi', gu: 'Gujarati',
    ta: 'Tamil', kn: 'Kannada', bn: 'Bengali', pa: 'Punjabi',
  };
  const prompt = `Translate the following text to ${langNames[targetLang] || 'English'}. Return ONLY the translated text, nothing else.\n\nText: "${text}"`;
  return generateText(prompt);
}

// ─────────────────────────────────────────────────────────────
// 8. SENTIMENT ANALYSIS
// ─────────────────────────────────────────────────────────────
export async function analyseSentiment(text: string): Promise<SentimentType> {
  const prompt = `Classify the sentiment of this civic request text as exactly one of: positive, neutral, negative, urgent.
Text: "${text}"
Return ONLY one word.`;
  const result = await generateText(prompt);
  const valid: SentimentType[] = ['positive', 'neutral', 'negative', 'urgent'];
  const lower = result.trim().toLowerCase() as SentimentType;
  return valid.includes(lower) ? lower : 'neutral';
}
