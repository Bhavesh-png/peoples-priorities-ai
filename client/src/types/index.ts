// ============================================================
// Shared TypeScript types for People's Priorities AI
// ============================================================

export type UserRole = 'citizen' | 'mp' | 'admin' | 'moderator';

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
  role: UserRole;
  constituency?: string;
  district?: string;
  state?: string;
  createdAt: string;
  isVerified: boolean;
}

// ---------- Submission / Suggestion ----------

export type Category =
  | 'roads'
  | 'water_supply'
  | 'electricity'
  | 'schools'
  | 'hospitals'
  | 'women_safety'
  | 'skill_development'
  | 'agriculture'
  | 'internet'
  | 'public_transport'
  | 'waste_management'
  | 'environment'
  | 'sports'
  | 'employment'
  | 'housing'
  | 'others';

export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';
export type SubmissionStatus = 'pending' | 'processing' | 'reviewed' | 'approved' | 'resolved' | 'rejected';
export type SubmissionType = 'text' | 'voice' | 'image' | 'combined';
export type SentimentType = 'positive' | 'neutral' | 'negative' | 'urgent';

export interface GeoLocation {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface AIAnalysis {
  extractedProblem: string;
  extractedLocation: string;
  category: Category;
  urgency: UrgencyLevel;
  estimatedBeneficiaries: number;
  keywords: string[];
  shortSummary: string;
  detailedSummary: string;
  sentiment: SentimentType;
  priorityScore: number;           // 0–100
  fakeProbability: number;         // 0–1
  isDuplicate: boolean;
  duplicateOf?: string;            // suggestion ID
  clusterGroup?: string;
  confidence: number;              // 0–1
  imageAnalysis?: ImageAnalysisResult;
  translatedText?: string;
  originalLanguage?: string;
}

export interface ImageAnalysisResult {
  detectedIssues: string[];
  severity: UrgencyLevel;
  description: string;
  recommendations: string[];
}

export interface Suggestion {
  id: string;
  userId?: string;                 // undefined if anonymous
  isAnonymous: boolean;
  type: SubmissionType;
  originalText?: string;
  voiceTranscript?: string;
  imageUrls?: string[];
  originalLanguage: string;
  translatedText?: string;
  category: Category;
  village: string;
  district: string;
  constituency: string;
  state: string;
  location?: GeoLocation;
  status: SubmissionStatus;
  aiAnalysis?: AIAnalysis;
  createdAt: string;
  updatedAt: string;
  upvotes: number;
  viewCount: number;
}

// ---------- Priority ----------

export interface PriorityScoreBreakdown {
  citizenDemand: number;
  populationImpact: number;
  infrastructureGap: number;
  governmentData: number;
  urgency: number;
  repeatedComplaints: number;
  aiConfidence: number;
  total: number;
}

export interface PriorityProject {
  id: string;
  title: string;
  category: Category;
  constituency: string;
  district: string;
  village: string;
  priorityScore: PriorityScoreBreakdown;
  totalScore: number;
  reasoning: string;
  risk: string;
  expectedImpact: string;
  estimatedBeneficiaries: number;
  budgetEstimate: {
    min: number;
    max: number;
    currency: string;
  };
  timeline: string;
  alternativeSolutions: string[];
  relatedSuggestions: string[];   // suggestion IDs
  createdAt: string;
  status: 'recommended' | 'approved' | 'in_progress' | 'completed';
  completionPercentage?: number;
  fundingDetails?: string;
  lastUpdated: string;
}

// ---------- Analytics ----------

export interface CategoryCount {
  category: Category;
  count: number;
  percentage: number;
}

export interface MonthlyTrend {
  month: string;
  submissions: number;
  resolved: number;
  pending: number;
}

export interface SentimentData {
  sentiment: SentimentType;
  count: number;
  percentage: number;
}

export interface VillageRanking {
  village: string;
  district: string;
  requestCount: number;
  topCategory: Category;
  priorityScore: number;
}

export interface DashboardStats {
  totalRequests: number;
  todaysRequests: number;
  pendingRequests: number;
  resolvedRequests: number;
  mostRequestedCategory: Category;
  avgPriorityScore: number;
  totalBeneficiaries: number;
  activeConstituencies: number;
}

// ---------- Government Data ----------

export interface GovernmentDataPoint {
  constituency: string;
  district: string;
  population: number;
  schools: number;
  hospitals: number;
  roadsKm: number;
  waterCoverage: number;     // percentage
  electricityCoverage: number; // percentage
  internetPenetration: number; // percentage
  schemes: GovernmentScheme[];
}

export interface GovernmentScheme {
  name: string;
  category: Category;
  budget: number;
  beneficiaries: number;
  status: 'active' | 'completed' | 'proposed';
}

// ---------- Chat ----------

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: string[];
}

// ---------- Notification ----------

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'approval' | 'status_update' | 'ai_insight' | 'duplicate_alert';
  read: boolean;
  createdAt: string;
  link?: string;
}

// ---------- API Responses ----------

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
