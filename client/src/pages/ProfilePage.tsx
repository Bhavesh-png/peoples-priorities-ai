import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Shield, LogOut, Edit3, Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageWrapper from '@/components/layout/PageWrapper';
import { useAuth } from '@/contexts/AuthContext';
import { logout } from '@/firebase/auth';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, firebaseUser, role } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    navigate('/');
  };

  return (
    <PageWrapper>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Profile Card */}
          <div className="glass-card p-6 text-center">
            <div className="relative inline-flex mb-4">
              <div className="w-24 h-24 rounded-full gradient-bg flex items-center justify-center text-white text-3xl font-bold shadow-2xl">
                {user?.displayName?.[0]?.toUpperCase() ?? firebaseUser?.email?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[var(--bg-card)] border-2 border-[var(--border)] flex items-center justify-center hover:bg-[var(--bg-elevated)] transition-colors">
                <Camera size={14} className="text-[var(--text-muted)]" />
              </button>
            </div>
            <h1 className="heading-md text-[var(--text-primary)] mb-1">
              {user?.displayName ?? 'User'}
            </h1>
            <p className="text-[var(--text-muted)] text-sm mb-3">{user?.email ?? firebaseUser?.email}</p>
            <div className="flex items-center justify-center gap-2">
              <span className={`badge ${role === 'mp' ? 'badge-purple' : role === 'admin' ? 'badge-danger' : role === 'moderator' ? 'badge-warning' : 'badge-primary'}`}>
                <Shield size={10} /> {role}
              </span>
              {user?.isVerified && <span className="badge badge-success">Verified</span>}
            </div>
          </div>

          {/* Profile Details */}
          <div className="glass-card p-5 space-y-4">
            <h2 className="font-semibold text-[var(--text-primary)] mb-4">Account Details</h2>
            {[
              { icon: User, label: 'Full Name', value: user?.displayName ?? '—' },
              { icon: Mail, label: 'Email', value: user?.email ?? firebaseUser?.email ?? '—' },
              { icon: Phone, label: 'Phone', value: user?.phoneNumber ?? '—' },
              { icon: MapPin, label: 'Constituency', value: user?.constituency ?? 'Not set' },
              { icon: MapPin, label: 'District', value: user?.district ?? 'Not set' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-elevated)]">
                <Icon size={15} className="text-[var(--text-muted)] flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-[var(--text-muted)]">{label}</div>
                  <div className="text-sm font-medium text-[var(--text-primary)] truncate">{value}</div>
                </div>
                <button className="p-1 rounded hover:bg-[var(--border)] transition-colors">
                  <Edit3 size={12} className="text-[var(--text-muted)]" />
                </button>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button className="btn-primary flex-1 justify-center flex items-center gap-2">
              <Edit3 size={15} /> Edit Profile
            </button>
            <button
              onClick={handleLogout}
              className="btn-secondary flex items-center gap-2 text-red-400 border-red-500/20 hover:bg-red-500/10"
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
}
