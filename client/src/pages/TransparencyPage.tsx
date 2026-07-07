import { motion } from 'framer-motion';
import { Eye, CheckCircle, Clock, Loader2, TrendingUp, Users, IndianRupee } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { getMockPriorityProjects } from '@/services/mockData';
import { CATEGORIES } from '@/config/constants';
import { formatRupees, formatCount } from '@/utils';
import type { Category } from '@/types';

const STATUS_CONFIG = {
  recommended: { label: 'Recommended', color: '#7c3aed', bg: 'rgba(124,58,237,0.1)' },
  approved: { label: 'Approved', color: '#1a56db', bg: 'rgba(26,86,219,0.1)' },
  in_progress: { label: 'In Progress', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  completed: { label: 'Completed', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
};

export default function TransparencyPage() {
  const projects = getMockPriorityProjects();

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Eye size={20} className="text-blue-400" />
            <span className="badge badge-primary">Public Portal</span>
          </div>
          <h1 className="heading-lg text-[var(--text-primary)] mb-3">Development Transparency</h1>
          <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
            Track approved projects, funding allocations, and real-time progress updates
            for your constituency's development initiatives.
          </p>
        </motion.div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Projects', value: '47', icon: TrendingUp, color: '#1a56db' },
            { label: 'In Progress', value: '12', icon: Clock, color: '#f59e0b' },
            { label: 'Completed', value: '23', icon: CheckCircle, color: '#10b981' },
            { label: 'Beneficiaries', value: '2.1L+', icon: Users, color: '#7c3aed' },
          ].map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="stat-card text-center"
            >
              <div className="w-10 h-10 rounded-xl mx-auto mb-2 flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div className="text-xl font-bold" style={{ color }}>{value}</div>
              <div className="text-xs text-[var(--text-muted)]">{label}</div>
            </motion.div>
          ))}
        </div>

        {/* Project List */}
        <div className="space-y-4">
          {projects.map((project, idx) => {
            const cat = CATEGORIES[project.category as Category];
            const statusCfg = STATUS_CONFIG[project.status as keyof typeof STATUS_CONFIG];
            const completion = project.completionPercentage ?? (project.status === 'completed' ? 100 : 0);

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-card p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                      style={{ background: cat?.bg }}
                    >
                      {cat?.icon}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <h3 className="font-bold text-[var(--text-primary)]">{project.title}</h3>
                      <span
                        className="badge text-[10px] font-semibold flex-shrink-0"
                        style={{ background: statusCfg?.bg, color: statusCfg?.color }}
                      >
                        {statusCfg?.label}
                      </span>
                    </div>

                    <p className="text-sm text-[var(--text-secondary)] mb-3">{project.expectedImpact}</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 text-xs">
                      <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                        <Users size={11} className="text-blue-400" />
                        {formatCount(project.estimatedBeneficiaries)} beneficiaries
                      </div>
                      <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                        <IndianRupee size={11} className="text-emerald-400" />
                        {formatRupees(project.budgetEstimate.min)}–{formatRupees(project.budgetEstimate.max)}
                      </div>
                      <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                        <Clock size={11} className="text-amber-400" />
                        {project.timeline}
                      </div>
                      <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                        <TrendingUp size={11} className="text-purple-400" />
                        Score: {project.totalScore}/100
                      </div>
                    </div>

                    {/* Progress */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-[var(--text-muted)]">Progress</span>
                        <span className="font-semibold" style={{ color: statusCfg?.color }}>{completion}%</span>
                      </div>
                      <div className="w-full h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${completion}%` }}
                          transition={{ delay: idx * 0.1 + 0.3, duration: 0.8 }}
                          className="h-full rounded-full"
                          style={{ background: statusCfg?.color }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Public note */}
          <div className="text-center py-6 text-sm text-[var(--text-muted)]">
            Showing 3 of 47 projects • Data updated in real-time via Firebase
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
