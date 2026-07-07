import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Legend, AreaChart, Area,
} from 'recharts';
import {
  TrendingUp, Users, CheckCircle, Clock, MapPin,
  Download, RefreshCw, Brain, BarChart3, Star, AlertTriangle,
} from 'lucide-react';
import { motion as m } from 'framer-motion';
import PageWrapper from '@/components/layout/PageWrapper';
import {
  getMockDashboardData, getMockCategoryData, getMockMonthlyTrend,
  getMockSentimentData, getMockVillageRanking, getMockGovernmentData,
} from '@/services/mockData';
import { CATEGORIES, URGENCY_CONFIG } from '@/config/constants';
import { formatCount, formatRupees } from '@/utils';
import type { Category } from '@/types';

const CHART_COLORS = ['#1a56db', '#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#84cc16'];

function StatCard({ label, value, icon: Icon, color, change }: {
  label: string; value: string | number; icon: React.ElementType;
  color: string; change?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="stat-card"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon size={20} style={{ color }} />
        </div>
        {change && (
          <span className="text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
            {change}
          </span>
        )}
      </div>
      <div className="heading-md text-[var(--text-primary)]">{value}</div>
      <div className="text-sm text-[var(--text-muted)] mt-0.5">{label}</div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'gov' | 'reports'>('overview');
  const [loading, setLoading] = useState(true);

  const stats = getMockDashboardData();
  const categories = getMockCategoryData();
  const monthly = getMockMonthlyTrend();
  const sentiment = getMockSentimentData();
  const villages = getMockVillageRanking();
  const govData = getMockGovernmentData('Pune South', 'Pune');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const handleExportPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("People's Priorities AI — Dashboard Report", 20, 20);
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 20, 35);
    doc.text(`Total Requests: ${stats.totalRequests}`, 20, 50);
    doc.text(`Resolved: ${stats.resolvedRequests}`, 20, 60);
    doc.text(`Pending: ${stats.pendingRequests}`, 20, 70);
    doc.text(`Beneficiaries: ${stats.totalBeneficiaries.toLocaleString()}`, 20, 80);
    doc.save('peoples-priorities-report.pdf');
  };

  const handleExportExcel = async () => {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.json_to_sheet(categories.map(c => ({
      Category: CATEGORIES[c.category as Category]?.label ?? c.category,
      Count: c.count,
      Percentage: `${c.percentage}%`,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Categories');
    XLSX.writeFile(wb, 'peoples-priorities-data.xlsx');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'gov', label: 'Gov Data', icon: Brain },
    { id: 'reports', label: 'Reports', icon: Download },
  ] as const;

  if (loading) {
    return (
      <PageWrapper>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="stat-card h-32 shimmer" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map(i => <div key={i} className="glass-card h-72 shimmer" />)}
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="heading-md text-[var(--text-primary)]">MP Analytics Dashboard</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Constituency: Pune South • District: Pune</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleExportPDF} className="btn-secondary text-xs flex items-center gap-1.5 px-3 py-2">
              <Download size={13} /> PDF
            </button>
            <button onClick={handleExportExcel} className="btn-secondary text-xs flex items-center gap-1.5 px-3 py-2">
              <Download size={13} /> Excel
            </button>
            <button onClick={() => setLoading(true)} className="btn-ghost p-2 rounded-lg">
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-6 border-b border-[var(--border)] pb-0 overflow-x-auto whitespace-nowrap hide-scrollbar">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px ${
                activeTab === id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatCard label="Total Requests" value={formatCount(stats.totalRequests)} icon={Users} color="#1a56db" change="+12%" />
              <StatCard label="Today's Requests" value={stats.todaysRequests} icon={TrendingUp} color="#7c3aed" change="+3" />
              <StatCard label="Pending Review" value={stats.pendingRequests} icon={Clock} color="#f59e0b" />
              <StatCard label="Resolved" value={stats.resolvedRequests} icon={CheckCircle} color="#10b981" change="+8%" />
            </div>

            {/* Extra KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="stat-card">
                <div className="flex items-center gap-2 mb-2">
                  <Brain size={16} className="text-blue-400" />
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Avg Priority Score</span>
                </div>
                <div className="text-3xl font-bold gradient-text">{stats.avgPriorityScore}</div>
                <div className="w-full h-1.5 bg-[var(--bg-elevated)] rounded-full mt-2">
                  <div className="h-full gradient-bg rounded-full" style={{ width: `${stats.avgPriorityScore}%` }} />
                </div>
              </div>
              <div className="stat-card">
                <div className="flex items-center gap-2 mb-2">
                  <Users size={16} className="text-emerald-400" />
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Total Beneficiaries</span>
                </div>
                <div className="text-3xl font-bold text-emerald-400">{formatCount(stats.totalBeneficiaries)}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1">Citizens potentially impacted</div>
              </div>
              <div className="stat-card">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin size={16} className="text-purple-400" />
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Top Issue</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-2xl">{CATEGORIES[stats.mostRequestedCategory]?.icon}</span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {CATEGORIES[stats.mostRequestedCategory]?.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Category Pie */}
              <div className="glass-card p-5">
                <h3 className="font-semibold text-[var(--text-primary)] mb-4">Requests by Category</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={categories}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={50}
                    >
                      {categories.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} strokeWidth={0} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number, name: string) => [val, CATEGORIES[name as Category]?.label ?? name]}
                      contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {categories.slice(0, 6).map((c, i) => (
                    <div key={c.category} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i] }} />
                      <span className="text-[var(--text-muted)] truncate">{CATEGORIES[c.category as Category]?.label ?? c.category}</span>
                      <span className="ml-auto font-semibold text-[var(--text-secondary)]">{c.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Monthly Trend */}
              <div className="glass-card p-5">
                <h3 className="font-semibold text-[var(--text-primary)] mb-4">Monthly Trend</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={monthly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradSubmissions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1a56db" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#1a56db" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradResolved" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                    <Legend />
                    <Area type="monotone" dataKey="submissions" stroke="#1a56db" fill="url(#gradSubmissions)" strokeWidth={2} name="Submissions" />
                    <Area type="monotone" dataKey="resolved" stroke="#10b981" fill="url(#gradResolved)" strokeWidth={2} name="Resolved" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Village Ranking */}
            <div className="glass-card p-5">
              <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                <MapPin size={16} className="text-red-400" /> Village Priority Ranking
              </h3>
              <div className="space-y-3">
                {villages.map((v, i) => (
                  <div key={v.village} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      i === 0 ? 'bg-amber-400 text-amber-900' :
                      i === 1 ? 'bg-slate-400 text-slate-900' :
                      i === 2 ? 'bg-orange-400 text-orange-900' :
                      'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                    }`}>{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-[var(--text-primary)] truncate">{v.village}</span>
                        <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                          <span className="text-xs text-[var(--text-muted)]">{v.requestCount} requests</span>
                          <span className="badge badge-primary text-xs">Score {v.priorityScore}</span>
                        </div>
                      </div>
                      <div className="w-full h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${v.priorityScore}%` }}
                          transition={{ delay: i * 0.1, duration: 0.8 }}
                          className="h-full rounded-full"
                          style={{ background: `linear-gradient(90deg, #1a56db, #7c3aed)` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Sentiment */}
            <div className="glass-card p-5">
              <h3 className="font-semibold text-[var(--text-primary)] mb-4">Sentiment Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={sentiment} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="sentiment" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {sentiment.map((s, i) => (
                      <Cell
                        key={i}
                        fill={s.sentiment === 'urgent' ? '#ef4444' : s.sentiment === 'negative' ? '#f97316' : s.sentiment === 'neutral' ? '#6366f1' : '#10b981'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Priority Distribution */}
            <div className="glass-card p-5">
              <h3 className="font-semibold text-[var(--text-primary)] mb-4">Category vs. Priority Score</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={categories.slice(0, 8).map((c, i) => ({ ...c, score: [87, 82, 74, 68, 71, 63, 58, 55][i] }))}
                  margin={{ top: 5, right: 10, left: -20, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                    tickFormatter={v => CATEGORIES[v as Category]?.icon ?? v}
                    angle={-30}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }}
                    labelFormatter={v => CATEGORIES[v as Category]?.label ?? v}
                  />
                  <Bar dataKey="score" name="Priority Score" fill="#1a56db" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="count" name="Request Count" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* GOVERNMENT DATA TAB */}
        {activeTab === 'gov' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Population', value: formatCount(govData.population), icon: Users, color: '#1a56db' },
                { label: 'Schools', value: govData.schools, icon: Brain, color: '#3b82f6' },
                { label: 'Hospitals', value: govData.hospitals, icon: AlertTriangle, color: '#ef4444' },
                { label: 'Roads (km)', value: formatCount(govData.roadsKm), icon: MapPin, color: '#f59e0b' },
              ].map(({ label, value, icon: Icon, color }) => (
                <StatCard key={label} label={label} value={value} icon={Icon} color={color} />
              ))}
            </div>

            <div className="glass-card p-5">
              <h3 className="font-semibold text-[var(--text-primary)] mb-4">Infrastructure Coverage</h3>
              <div className="space-y-4">
                {[
                  { label: 'Water Supply Coverage', pct: govData.waterCoverage, color: '#06b6d4' },
                  { label: 'Electricity Coverage', pct: govData.electricityCoverage, color: '#eab308' },
                  { label: 'Internet Penetration', pct: govData.internetPenetration, color: '#7c3aed' },
                ].map(({ label, pct, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-[var(--text-secondary)]">{label}</span>
                      <span className="font-semibold" style={{ color }}>{pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8 }}
                        className="h-full rounded-full"
                        style={{ background: color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="font-semibold text-[var(--text-primary)] mb-4">Active Government Schemes</h3>
              <div className="space-y-3">
                {govData.schemes.map(scheme => (
                  <div key={scheme.name} className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]">
                    <div>
                      <div className="text-sm font-medium text-[var(--text-primary)]">{scheme.name}</div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {formatRupees(scheme.budget)} • {formatCount(scheme.beneficiaries)} beneficiaries
                      </div>
                    </div>
                    <span className="badge badge-success">{scheme.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="glass-card p-6 text-center">
              <Download size={32} className="text-blue-400 mx-auto mb-3" />
              <h3 className="font-semibold text-[var(--text-primary)] mb-2">Export Reports</h3>
              <p className="text-sm text-[var(--text-secondary)] mb-6">
                Download comprehensive reports for constituency analysis
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button onClick={handleExportPDF} className="btn-primary flex items-center gap-2 justify-center">
                  <Download size={16} /> Download PDF Report
                </button>
                <button onClick={handleExportExcel} className="btn-secondary flex items-center gap-2 justify-center">
                  <Download size={16} /> Download Excel Data
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'Monthly Summary', desc: 'All submissions for the current month', icon: '📊' },
                { title: 'Category Analysis', desc: 'Breakdown by issue category', icon: '📋' },
                { title: 'Village Ranking', desc: 'Priority ranking of all villages', icon: '🗺️' },
                { title: 'AI Priority Projects', desc: 'Top 10 recommended projects', icon: '🧠' },
              ].map(({ title, desc, icon }) => (
                <div key={title} className="stat-card flex items-center gap-4 cursor-pointer hover:border-blue-500 transition-all">
                  <span className="text-3xl">{icon}</span>
                  <div>
                    <div className="font-medium text-[var(--text-primary)]">{title}</div>
                    <div className="text-xs text-[var(--text-muted)]">{desc}</div>
                  </div>
                  <Download size={14} className="ml-auto text-[var(--text-muted)]" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
