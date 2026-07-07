/**
 * Mock Government Data Service
 * Simulates realistic government dataset APIs.
 * Replace with real API calls post-hackathon.
 */

import type { GovernmentDataPoint, GovernmentScheme } from '@/types';

const MOCK_SCHEMES: GovernmentScheme[] = [
  { name: 'Pradhan Mantri Gram Sadak Yojana', category: 'roads', budget: 50000000, beneficiaries: 25000, status: 'active' },
  { name: 'Jal Jeevan Mission', category: 'water_supply', budget: 80000000, beneficiaries: 40000, status: 'active' },
  { name: 'PM Kisan Samman Nidhi', category: 'agriculture', budget: 30000000, beneficiaries: 15000, status: 'active' },
  { name: 'Ayushman Bharat', category: 'hospitals', budget: 60000000, beneficiaries: 50000, status: 'active' },
  { name: 'Smart Cities Mission', category: 'internet', budget: 100000000, beneficiaries: 200000, status: 'active' },
  { name: 'Skill India Programme', category: 'skill_development', budget: 20000000, beneficiaries: 10000, status: 'active' },
];

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getMockGovernmentData(constituency: string, district: string): GovernmentDataPoint {
  return {
    constituency,
    district,
    population: randomBetween(80000, 500000),
    schools: randomBetween(20, 150),
    hospitals: randomBetween(3, 30),
    roadsKm: randomBetween(100, 1200),
    waterCoverage: randomBetween(40, 95),
    electricityCoverage: randomBetween(60, 99),
    internetPenetration: randomBetween(20, 85),
    schemes: MOCK_SCHEMES.slice(0, randomBetween(3, 6)),
  };
}

// Mock analytics for when no Firestore data exists
export function getMockDashboardData() {
  return {
    totalRequests: 1247,
    todaysRequests: 23,
    pendingRequests: 387,
    resolvedRequests: 312,
    mostRequestedCategory: 'roads' as const,
    avgPriorityScore: 67,
    totalBeneficiaries: 284000,
    activeConstituencies: 12,
  };
}

export function getMockCategoryData() {
  return [
    { category: 'roads', count: 287, percentage: 23 },
    { category: 'water_supply', count: 195, percentage: 15.6 },
    { category: 'electricity', count: 156, percentage: 12.5 },
    { category: 'schools', count: 134, percentage: 10.7 },
    { category: 'hospitals', count: 112, percentage: 9 },
    { category: 'women_safety', count: 98, percentage: 7.9 },
    { category: 'agriculture', count: 87, percentage: 7 },
    { category: 'waste_management', count: 74, percentage: 5.9 },
    { category: 'others', count: 104, percentage: 8.4 },
  ];
}

export function getMockMonthlyTrend() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.slice(0, 7).map((month, i) => ({
    month,
    submissions: randomBetween(80 + i * 15, 150 + i * 20),
    resolved: randomBetween(30 + i * 8, 70 + i * 10),
    pending: randomBetween(20, 60),
  }));
}

export function getMockSentimentData() {
  return [
    { sentiment: 'urgent', count: 312, percentage: 25 },
    { sentiment: 'negative', count: 498, percentage: 40 },
    { sentiment: 'neutral', count: 299, percentage: 24 },
    { sentiment: 'positive', count: 138, percentage: 11 },
  ];
}

export function getMockVillageRanking() {
  return [
    { village: 'Hadapsar', district: 'Pune', requestCount: 145, topCategory: 'roads' as const, priorityScore: 87 },
    { village: 'Wakad', district: 'Pune', requestCount: 132, topCategory: 'water_supply' as const, priorityScore: 82 },
    { village: 'Kharadi', district: 'Pune', requestCount: 118, topCategory: 'electricity' as const, priorityScore: 79 },
    { village: 'Baner', district: 'Pune', requestCount: 97, topCategory: 'schools' as const, priorityScore: 74 },
    { village: 'Kondhwa', district: 'Pune', requestCount: 89, topCategory: 'hospitals' as const, priorityScore: 71 },
    { village: 'Bibwewadi', district: 'Pune', requestCount: 76, topCategory: 'waste_management' as const, priorityScore: 68 },
    { village: 'Ambegaon', district: 'Pune', requestCount: 65, topCategory: 'agriculture' as const, priorityScore: 63 },
    { village: 'Dhayari', district: 'Pune', requestCount: 54, topCategory: 'internet' as const, priorityScore: 58 },
  ];
}

export function getMockHeatmapPoints(): Array<{ lat: number; lng: number; intensity: number; village: string; category: string }> {
  // Pune area mock hotspots
  const base = { lat: 18.5204, lng: 73.8567 };
  return Array.from({ length: 60 }, (_, i) => ({
    lat: base.lat + (Math.random() - 0.5) * 0.3,
    lng: base.lng + (Math.random() - 0.5) * 0.4,
    intensity: Math.random() * 0.8 + 0.2,
    village: ['Hadapsar', 'Wakad', 'Kharadi', 'Baner', 'Kondhwa', 'Bibwewadi'][Math.floor(Math.random() * 6)],
    category: ['roads', 'water_supply', 'electricity', 'schools', 'hospitals'][Math.floor(Math.random() * 5)],
  }));
}

export function getMockPriorityProjects() {
  return [
    {
      id: '1',
      title: 'Hadapsar Road Widening Project',
      category: 'roads' as const,
      constituency: 'Pune South',
      district: 'Pune',
      village: 'Hadapsar',
      totalScore: 87,
      reasoning: '145 citizen requests, high accident rate, 35,000 daily commuters affected',
      risk: 'Traffic disruption during construction (mitigable with phased approach)',
      expectedImpact: 'Reduce commute time by 40%, eliminate accident blackspot',
      estimatedBeneficiaries: 85000,
      budgetEstimate: { min: 15000000, max: 25000000, currency: 'INR' },
      timeline: '12-18 months',
      alternativeSolutions: ['Road resurfacing only (lower cost)', 'Traffic signal optimisation'],
      relatedSuggestions: [],
      createdAt: new Date().toISOString(),
      status: 'recommended' as const,
      lastUpdated: new Date().toISOString(),
      priorityScore: {
        citizenDemand: 90, populationImpact: 85, infrastructureGap: 80,
        governmentData: 75, urgency: 95, repeatedComplaints: 88, aiConfidence: 92, total: 87,
      },
    },
    {
      id: '2',
      title: 'Wakad Water Supply Pipeline Upgrade',
      category: 'water_supply' as const,
      constituency: 'Pune North',
      district: 'Pune',
      village: 'Wakad',
      totalScore: 82,
      reasoning: '132 requests citing irregular supply, WHO-substandard water quality detected',
      risk: 'Ground excavation challenges in dense residential areas',
      expectedImpact: '24/7 clean water access for 50,000 households',
      estimatedBeneficiaries: 50000,
      budgetEstimate: { min: 20000000, max: 35000000, currency: 'INR' },
      timeline: '8-12 months',
      alternativeSolutions: ['Water tanker service (interim)', 'Rainwater harvesting program'],
      relatedSuggestions: [],
      createdAt: new Date().toISOString(),
      status: 'approved' as const,
      completionPercentage: 15,
      lastUpdated: new Date().toISOString(),
      priorityScore: {
        citizenDemand: 85, populationImpact: 88, infrastructureGap: 90,
        governmentData: 70, urgency: 80, repeatedComplaints: 75, aiConfidence: 85, total: 82,
      },
    },
    {
      id: '3',
      title: 'Kharadi Public School Digital Transformation',
      category: 'schools' as const,
      constituency: 'Pune East',
      district: 'Pune',
      village: 'Kharadi',
      totalScore: 79,
      reasoning: '118 requests, 2,400 students without computer access, digital divide concerns',
      risk: 'Teacher training time requirement',
      expectedImpact: 'Digital literacy for 2,400 students, improved learning outcomes',
      estimatedBeneficiaries: 12000,
      budgetEstimate: { min: 5000000, max: 8000000, currency: 'INR' },
      timeline: '3-6 months',
      alternativeSolutions: ['Mobile computer labs', 'Tablet program partnership with NGOs'],
      relatedSuggestions: [],
      createdAt: new Date().toISOString(),
      status: 'recommended' as const,
      lastUpdated: new Date().toISOString(),
      priorityScore: {
        citizenDemand: 80, populationImpact: 75, infrastructureGap: 85,
        governmentData: 72, urgency: 78, repeatedComplaints: 82, aiConfidence: 88, total: 79,
      },
    },
  ];
}
