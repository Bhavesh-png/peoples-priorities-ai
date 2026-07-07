import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield, Users, FileText, Settings, BarChart3, Trash2,
  CheckCircle, XCircle, Eye, AlertTriangle, Search, Filter,
} from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { useAuth } from '@/contexts/AuthContext';
import { CATEGORIES } from '@/config/constants';
import { timeAgo } from '@/utils';
import type { Category } from '@/types';

// Mock admin data
const MOCK_SUBMISSIONS = [
  { id: '1', text: 'Road near school is very dangerous', category: 'roads', village: 'Hadapsar', status: 'pending', score: 87, fake: 0.02, ts: '2025-07-06T10:00:00Z' },
  { id: '2', text: 'Water supply stopped for 3 days', category: 'water_supply', village: 'Wakad', status: 'approved', score: 82, fake: 0.05, ts: '2025-07-05T14:00:00Z' },
  { id: '3', text: 'Electricity problem in colony', category: 'electricity', village: 'Baner', status: 'pending', score: 68, fake: 0.01, ts: '2025-07-04T09:00:00Z' },
  { id: '4', text: 'New school building needed urgently', category: 'schools', village: 'Kharadi', status: 'reviewed', score: 74, fake: 0.08, ts: '2025-07-03T11:00:00Z' },
  { id: '5', text: 'Garbage not collected for weeks', category: 'waste_management', village: 'Bibwewadi', status: 'pending', score: 65, fake: 0.15, ts: '2025-07-02T16:00:00Z' },
];

const MOCK_USERS = [
  { uid: '1', name: 'Priya Sharma', email: 'priya@email.com', role: 'citizen', submissions: 5, joined: '2025-06-01' },
  { uid: '2', name: 'Rajesh Kumar', email: 'rajesh@email.com', role: 'mp', submissions: 0, joined: '2025-05-15' },
  { uid: '3', name: 'Anita Devi', email: 'anita@email.com', role: 'moderator', submissions: 2, joined: '2025-06-10' },
];

const ADMIN_TABS = [
  { id: 'submissions', label: 'Submissions', icon: FileText },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'AI Settings', icon: Settings },
] as const;

export default function AdminPage() {
  const { role } = useAuth();
  const [activeTab, setActiveTab] = useState<'submissions' | 'users' | 'analytics' | 'settings'>('submissions');
  const [searchQ, setSearchQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  if (role !== 'admin' && role !== 'moderator') {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Shield size={48} className="text-red-400 mx-auto mb-4" />
            <h2 className="heading-md text-[var(--text-primary)] mb-2">Access Denied</h2>
            <p className="text-[var(--text-secondary)]">You need Admin or Moderator role to access this page.</p>
          </div>
        </div>
      </PageWrapper>
    );
  }

  const filtered = MOCK_SUBMISSIONS.filter(s =>
    (statusFilter === 'all' || s.status === statusFilter) &&
    (s.text.toLowerCase().includes(searchQ.toLowerCase()) || s.village.toLowerCase().includes(searchQ.toLowerCase()))
  );

  return (
    <PageWrapper>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
            <Shield size={20} className="text-red-400" />
          </div>
          <div>
            <h1 className="heading-md text-[var(--text-primary)]">Admin Panel</h1>
            <p className="text-sm text-[var(--text-secondary)]">Role: <span className="text-red-400 font-semibold">{role}</span></p>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Submissions', value: MOCK_SUBMISSIONS.length, color: '#1a56db' },
            { label: 'Pending Review', value: MOCK_SUBMISSIONS.filter(s => s.status === 'pending').length, color: '#f59e0b' },
            { label: 'Flagged (AI)', value: MOCK_SUBMISSIONS.filter(s => s.fake > 0.1).length, color: '#ef4444' },
            { label: 'Approved', value: MOCK_SUBMISSIONS.filter(s => s.status === 'approved').length, color: '#10b981' },
          ].map(({ label, value, color }) => (
            <div key={label} className="stat-card">
              <div className="text-2xl font-bold mb-1" style={{ color }}>{value}</div>
              <div className="text-xs text-[var(--text-muted)]">{label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mb-6 border-b border-[var(--border)]">
          {ADMIN_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px ${
                activeTab === id ? 'border-blue-500 text-blue-400' : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {/* SUBMISSIONS TAB */}
        {activeTab === 'submissions' && (
          <div>
            <div className="flex gap-3 mb-4">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  placeholder="Search submissions…"
                  className="input-base pl-9"
                />
              </div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="input-base w-auto"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="space-y-3">
              {filtered.map((s, i) => {
                const cat = CATEGORIES[s.category as Category];
                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="glass-card p-4 flex items-start gap-3"
                  >
                    <span className="text-xl flex-shrink-0">{cat?.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                        <p className="text-sm font-medium text-[var(--text-primary)]">{s.text}</p>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {s.fake > 0.1 && (
                            <span className="badge badge-warning text-[10px]">
                              <AlertTriangle size={9} /> Flagged
                            </span>
                          )}
                          <span className={`badge text-[10px] ${s.status === 'approved' ? 'badge-success' : s.status === 'pending' ? 'badge-warning' : 'badge-primary'}`}>
                            {s.status}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                        <span>📍 {s.village}</span>
                        <span>Score: <strong className="text-blue-400">{s.score}</strong></span>
                        <span>Fake prob: <strong className={s.fake > 0.1 ? 'text-amber-400' : 'text-emerald-400'}>{Math.round(s.fake * 100)}%</strong></span>
                        <span>{timeAgo(s.ts)}</span>
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors" title="View">
                        <Eye size={13} />
                      </button>
                      <button className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors" title="Approve">
                        <CheckCircle size={13} />
                      </button>
                      <button className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors" title="Reject">
                        <XCircle size={13} />
                      </button>
                      <button className="p-1.5 rounded-lg bg-slate-500/10 text-slate-400 hover:bg-slate-500/20 transition-colors" title="Delete">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="glass-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left">
                  {['User', 'Email', 'Role', 'Submissions', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MOCK_USERS.map((u, i) => (
                  <tr key={u.uid} className="border-b border-[var(--border)] hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold">
                          {u.name[0]}
                        </div>
                        <span className="font-medium text-[var(--text-primary)]">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-[10px] ${u.role === 'mp' ? 'badge-purple' : u.role === 'moderator' ? 'badge-warning' : 'badge-primary'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{u.submissions}</td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{u.joined}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button className="p-1 rounded text-blue-400 hover:bg-blue-500/10 transition-colors"><Eye size={13} /></button>
                        <button className="p-1 rounded text-red-400 hover:bg-red-500/10 transition-colors"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            {[
              { label: 'Duplicate Detection Threshold', desc: 'Cosine similarity threshold for marking submissions as duplicates', value: '0.85' },
              { label: 'Fake Submission Threshold', desc: 'Probability above which submissions are flagged for review', value: '0.10' },
              { label: 'Auto-approve Priority Score', desc: 'Submissions with score above this are auto-prioritised', value: '75' },
              { label: 'AI Confidence Minimum', desc: 'Minimum Gemini confidence for automatic processing', value: '0.70' },
            ].map(({ label, desc, value }) => (
              <div key={label} className="glass-card p-4 flex items-center gap-4">
                <div className="flex-1">
                  <div className="font-medium text-sm text-[var(--text-primary)]">{label}</div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">{desc}</div>
                </div>
                <input
                  type="number"
                  defaultValue={value}
                  step="0.01"
                  className="input-base w-24 text-center"
                />
              </div>
            ))}
            <button className="btn-primary">Save AI Settings</button>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
