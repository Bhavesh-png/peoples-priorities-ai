import type { Category } from '@/types';

// ── Category metadata ───────────────────────────────────────
export const CATEGORIES: Record<Category, { label: string; icon: string; color: string; bg: string }> = {
  roads: { label: 'Roads & Infrastructure', icon: '🛣️', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  water_supply: { label: 'Water Supply', icon: '💧', color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
  electricity: { label: 'Electricity', icon: '⚡', color: '#eab308', bg: 'rgba(234,179,8,0.1)' },
  schools: { label: 'Schools & Education', icon: '🏫', color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  hospitals: { label: 'Hospitals & Health', icon: '🏥', color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  women_safety: { label: "Women's Safety", icon: '🛡️', color: '#ec4899', bg: 'rgba(236,72,153,0.1)' },
  skill_development: { label: 'Skill Development', icon: '🎯', color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
  agriculture: { label: 'Agriculture', icon: '🌾', color: '#22c55e', bg: 'rgba(34,197,94,0.1)' },
  internet: { label: 'Internet & Connectivity', icon: '📡', color: '#7c3aed', bg: 'rgba(124,58,237,0.1)' },
  public_transport: { label: 'Public Transport', icon: '🚌', color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  waste_management: { label: 'Waste Management', icon: '♻️', color: '#84cc16', bg: 'rgba(132,204,22,0.1)' },
  environment: { label: 'Environment', icon: '🌿', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  sports: { label: 'Sports & Recreation', icon: '⚽', color: '#0ea5e9', bg: 'rgba(14,165,233,0.1)' },
  employment: { label: 'Employment', icon: '💼', color: '#14b8a6', bg: 'rgba(20,184,166,0.1)' },
  housing: { label: 'Housing', icon: '🏠', color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
  others: { label: 'Others', icon: '📋', color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' },
};

// ── Districts / States mock data ────────────────────────────
export const STATES = [
  'Maharashtra', 'Gujarat', 'Karnataka', 'Tamil Nadu',
  'Uttar Pradesh', 'West Bengal', 'Punjab', 'Rajasthan',
  'Madhya Pradesh', 'Bihar',
];

export const DISTRICTS: Record<string, string[]> = {
  Maharashtra: ['Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Aurangabad', 'Solapur', 'Kolhapur'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar'],
  Karnataka: ['Bangalore', 'Mysore', 'Hubli', 'Mangalore', 'Belgaum', 'Gulbarga'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Allahabad'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri'],
  Punjab: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner'],
  'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain'],
  Bihar: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga'],
};

// ── Languages ───────────────────────────────────────────────
export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ' },
];

// ── Nav Items ───────────────────────────────────────────────
export const NAV_ITEMS = [
  { label: 'Home', path: '/', icon: 'Home' },
  { label: 'Submit', path: '/submit', icon: 'MessageSquarePlus' },
  { label: 'Heatmap', path: '/heatmap', icon: 'Map' },
  { label: 'Dashboard', path: '/dashboard', icon: 'BarChart3' },
  { label: 'Priorities', path: '/priorities', icon: 'TrendingUp' },
  { label: 'Transparency', path: '/transparency', icon: 'Eye' },
  { label: 'Chat AI', path: '/chat', icon: 'Bot' },
];

// ── Priority score weights ──────────────────────────────────
export const PRIORITY_WEIGHTS = {
  citizenDemand: 0.25,
  populationImpact: 0.20,
  infrastructureGap: 0.20,
  governmentData: 0.15,
  urgency: 0.10,
  repeatedComplaints: 0.05,
  aiConfidence: 0.05,
};

// ── Urgency config ──────────────────────────────────────────
export const URGENCY_CONFIG = {
  low: { label: 'Low', color: '#22c55e', bg: 'rgba(34,197,94,0.1)', score: 25 },
  medium: { label: 'Medium', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', score: 50 },
  high: { label: 'High', color: '#f97316', bg: 'rgba(249,115,22,0.1)', score: 75 },
  critical: { label: 'Critical', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', score: 100 },
};
