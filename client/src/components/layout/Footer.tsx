import { Link } from 'react-router-dom';
import { GitBranch, ExternalLink, Heart, MapPin, Phone, Mail } from 'lucide-react';

const FOOTER_LINKS = {
  Platform: [
    { label: 'Submit Request', path: '/submit' },
    { label: 'Live Heatmap', path: '/heatmap' },
    { label: 'MP Dashboard', path: '/dashboard' },
    { label: 'AI Priorities', path: '/priorities' },
    { label: 'Transparency', path: '/transparency' },
  ],
  Features: [
    { label: 'Voice Submission', path: '/submit?tab=voice' },
    { label: 'Image Analysis', path: '/submit?tab=image' },
    { label: 'AI Chat Assistant', path: '/chat' },
    { label: 'Government Data', path: '/dashboard?tab=gov' },
    { label: 'Reports', path: '/dashboard?tab=reports' },
  ],
  About: [
    { label: 'How It Works', path: '/#how-it-works' },
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Terms of Service', path: '/terms' },
    { label: 'Contact', path: '/contact' },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-card)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4 group">
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <span className="text-white font-bold text-xl" style={{ fontFamily: 'var(--font-display)' }}>P</span>
              </div>
              <div>
                <div className="font-bold gradient-text" style={{ fontFamily: 'var(--font-display)' }}>
                  People's Priorities AI
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Turning Citizens' Voices into Action
                </div>
              </div>
            </Link>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-xs mb-4">
              An AI-powered civic platform connecting citizens with their elected representatives
              to drive community development through data-driven insights.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <MapPin size={12} /> New Delhi, India
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Mail size={12} /> contact@peoplesprior.ai
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <Phone size={12} /> +91 98765 43210
              </div>
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <div key={group}>
              <h3 className="font-semibold text-sm text-[var(--text-primary)] mb-3">{group}</h3>
              <ul className="space-y-2">
                {links.map(({ label, path }) => (
                  <li key={label}>
                    <Link
                      to={path}
                      className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors hover:translate-x-1 inline-flex items-center gap-1"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[var(--text-muted)] flex items-center gap-1">
            Made with <Heart size={12} className="text-red-400 fill-red-400" /> for the{' '}
            <span className="gradient-text font-semibold">Build with AI Hackathon</span>
          </p>
          <div className="flex items-center gap-3">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="btn-ghost p-1.5 rounded-lg">
              <GitBranch size={15} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="btn-ghost p-1.5 rounded-lg">
              <ExternalLink size={15} />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="btn-ghost p-1.5 rounded-lg">
              <ExternalLink size={15} />
            </a>
          </div>
          <p className="text-xs text-[var(--text-muted)]">© 2025 People's Priorities AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
