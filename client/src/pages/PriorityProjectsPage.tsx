import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Loader2, Sparkles, Clock, Users, IndianRupee, AlertTriangle, CheckCircle, Lightbulb } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { getMockPriorityProjects } from '@/services/mockData';
import { generateProjectRecommendations } from '@/ai/geminiService';
import { CATEGORIES, URGENCY_CONFIG } from '@/config/constants';
import { formatRupees, formatCount } from '@/utils';
import type { Category } from '@/types';
import { toast } from 'sonner';

export default function PriorityProjectsPage() {
  const [projects, setProjects] = useState(getMockPriorityProjects());
  const [aiProjects, setAiProjects] = useState<Awaited<ReturnType<typeof generateProjectRecommendations>> | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'mock' | 'ai'>('mock');

  const runAIRecommendations = async () => {
    setLoading(true);
    try {
      const recs = await generateProjectRecommendations(
        [
          { category: 'roads', count: 145, village: 'Hadapsar' },
          { category: 'water_supply', count: 132, village: 'Wakad' },
          { category: 'schools', count: 118, village: 'Kharadi' },
          { category: 'electricity', count: 97, village: 'Baner' },
          { category: 'hospitals', count: 89, village: 'Kondhwa' },
        ],
        'Pune South',
        480000
      );
      setAiProjects(recs);
      setActiveTab('ai');
      toast.success('AI recommendations generated!');
    } catch {
      toast.error('AI recommendation failed. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  const displayProjects = activeTab === 'ai' && aiProjects ? aiProjects : projects;

  const getScoreColor = (score: number) =>
    score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : score >= 40 ? '#f97316' : '#ef4444';

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={20} className="text-blue-400" />
              <h1 className="heading-md text-[var(--text-primary)]">AI Priority Projects</h1>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Data-driven development project recommendations for Pune South
            </p>
          </div>
          <button
            onClick={runAIRecommendations}
            disabled={loading}
            className="btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            {loading ? (
              <><Loader2 size={16} className="animate-spin" /> Generating…</>
            ) : (
              <><Sparkles size={16} /> Generate with Gemini</>
            )}
          </button>
        </div>

        {/* Tabs */}
        {aiProjects && (
          <div className="flex items-center gap-2 mb-6">
            {[
              { id: 'mock', label: 'Pre-loaded Projects' },
              { id: 'ai', label: 'AI Generated (Gemini)' },
            ].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as 'mock' | 'ai')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === id ? 'gradient-bg text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Projects */}
        <div className="space-y-4">
          {displayProjects.map((project, idx) => {
            const cat = CATEGORIES[('category' in project ? project.category : 'others') as Category];
            const score = 'totalScore' in project ? project.totalScore : project.priorityScore;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="glass-card p-5 hover:border-[var(--border-strong)] transition-all duration-200"
              >
                <div className="flex items-start gap-4">
                  {/* Rank Badge */}
                  <div className="flex flex-col items-center gap-1 flex-shrink-0">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black"
                      style={{ background: `${getScoreColor(score)}20`, color: getScoreColor(score) }}>
                      #{idx + 1}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-bold text-[var(--text-primary)] text-base leading-tight">
                          {'title' in project ? project.title : `${cat?.label} Project`}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="badge badge-primary text-[10px]">
                            {cat?.icon} {cat?.label}
                          </span>
                          {'status' in project && (
                            <span className={`badge text-[10px] ${
                              project.status === 'approved' ? 'badge-success' :
                              project.status === 'in_progress' ? 'badge-warning' :
                              project.status === 'completed' ? 'badge-success' : 'badge-purple'
                            }`}>
                              {project.status}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Score Ring */}
                      <div className="text-right">
                        <div className="text-2xl font-black" style={{ color: getScoreColor(score) }}>{score}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">Priority Score</div>
                      </div>
                    </div>

                    {/* Score Bar */}
                    <div className="w-full h-1.5 bg-[var(--bg-elevated)] rounded-full mb-3">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ delay: idx * 0.1 + 0.3, duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{ background: getScoreColor(score) }}
                      />
                    </div>

                    {/* Reasoning */}
                    <p className="text-sm text-[var(--text-secondary)] mb-3 leading-relaxed">
                      {'reasoning' in project ? project.reasoning : project.whySelected}
                    </p>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                      <div className="p-2 rounded-lg bg-[var(--bg-elevated)] text-center">
                        <Users size={12} className="text-blue-400 mx-auto mb-1" />
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {formatCount('estimatedBeneficiaries' in project ? project.estimatedBeneficiaries : 0)}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">Beneficiaries</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[var(--bg-elevated)] text-center">
                        <IndianRupee size={12} className="text-emerald-400 mx-auto mb-1" />
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {'budgetEstimate' in project
                            ? formatRupees(project.budgetEstimate.min)
                            : formatRupees('budgetEstimateMin' in project ? (project as { budgetEstimateMin: number }).budgetEstimateMin : 0)}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">Min Budget</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[var(--bg-elevated)] text-center">
                        <Clock size={12} className="text-amber-400 mx-auto mb-1" />
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {'timeline' in project ? project.timeline : '—'}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">Timeline</div>
                      </div>
                      <div className="p-2 rounded-lg bg-[var(--bg-elevated)] text-center">
                        <AlertTriangle size={12} className="text-red-400 mx-auto mb-1" />
                        <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                          {'risk' in project ? project.risk.split(' ').slice(0, 2).join(' ') + '…' : '—'}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">Key Risk</div>
                      </div>
                    </div>

                    {/* Expected Impact */}
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-sm flex items-start gap-2">
                      <CheckCircle size={14} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                      <span className="text-emerald-300">
                        {'expectedImpact' in project ? project.expectedImpact : ''}
                      </span>
                    </div>

                    {/* Alternative Solutions */}
                    {'alternativeSolutions' in project && project.alternativeSolutions.length > 0 && (
                      <div className="mt-3 flex items-start gap-2">
                        <Lightbulb size={13} className="text-amber-400 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-[var(--text-muted)]">
                          <span className="text-amber-400 font-semibold">Alternatives: </span>
                          {project.alternativeSolutions.join(' • ')}
                        </div>
                      </div>
                    )}

                    {/* Completion bar for in-progress */}
                    {'completionPercentage' in project && project.completionPercentage !== undefined && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-[var(--text-muted)]">Progress</span>
                          <span className="text-blue-400 font-semibold">{project.completionPercentage}%</span>
                        </div>
                        <div className="w-full h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                          <div
                            className="h-full gradient-bg rounded-full transition-all duration-500"
                            style={{ width: `${project.completionPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PageWrapper>
  );
}
