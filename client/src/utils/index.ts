import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Tailwind className merger */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format number with Indian locale (e.g. 1,00,000) */
export function formatINR(n: number): string {
  return new Intl.NumberFormat('en-IN').format(n);
}

/** Format currency in Indian Rupees */
export function formatRupees(n: number): string {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(1)} Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(1)} L`;
  if (n >= 1_000) return `₹${(n / 1_000).toFixed(1)}K`;
  return `₹${n}`;
}

/** Format large numbers (1.2M, 45K, etc.) */
export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/** Relative time (2 hours ago, etc.) */
export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Truncate long text */
export function truncate(text: string, maxLen = 120): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trim() + '…';
}

/** Get urgency colour from score */
export function urgencyFromScore(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

/** Convert audio blob to base64 */
export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/** Convert file to base64 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Detect language code from text using simple heuristics */
export function detectScriptLanguage(text: string): string {
  if (/[\u0900-\u097F]/.test(text)) return 'hi';  // Devanagari (Hindi/Marathi)
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';  // Gujarati
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';  // Tamil
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';  // Kannada
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';  // Bengali
  if (/[\u0A00-\u0A7F]/.test(text)) return 'pa';  // Punjabi (Gurmukhi)
  return 'en';
}

/** Sleep utility */
export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** Generate a random ID */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Calculate percentage */
export function percentage(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 100);
}
