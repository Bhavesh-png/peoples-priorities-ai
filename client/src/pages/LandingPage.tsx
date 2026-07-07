import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import {
  Mic, Image, MapPin, Brain, TrendingUp, Users, Shield,
  MessageSquarePlus, ChevronRight, Zap, Globe, BarChart3,
  ArrowRight, Star, CheckCircle, Sparkles, Play,
} from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';

// ── Animated Counter ────────────────────────────────────────
function AnimatedCounter({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { stiffness: 60, damping: 20 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView) motionVal.set(target);
  }, [inView, target, motionVal]);

  useEffect(() => {
    return spring.on('change', v => setDisplay(Math.round(v)));
  }, [spring]);

  return (
    <span ref={ref}>
      {prefix}{display.toLocaleString('en-IN')}{suffix}
    </span>
  );
}

// ── Stats Data ──────────────────────────────────────────────
const STATS = [
  { label: 'Citizen Requests', value: 48273, suffix: '+', icon: MessageSquarePlus, color: '#1a56db' },
  { label: 'Villages Covered', value: 3400, suffix: '+', icon: MapPin, color: '#7c3aed' },
  { label: 'Issues Resolved', value: 12890, suffix: '+', icon: CheckCircle, color: '#06b6d4' },
  { label: 'MPs Onboarded', value: 127, suffix: '', icon: Users, color: '#10b981' },
];

// ── Features ────────────────────────────────────────────────
const FEATURES = [
  {
    icon: Brain,
    title: 'AI-Powered Analysis',
    desc: 'Gemini AI analyses every submission — extracting problems, locations, urgency levels, and generating priority scores automatically.',
    color: '#1a56db',
    gradient: 'from-blue-600/20 to-blue-600/5',
  },
  {
    icon: Mic,
    title: 'Voice Submissions',
    desc: 'Citizens speak in any of 8 Indian languages. AI transcribes, translates, and processes voice submissions in real time.',
    color: '#7c3aed',
    gradient: 'from-purple-600/20 to-purple-600/5',
  },
  {
    icon: Image,
    title: 'Image Analysis',
    desc: 'Upload photos of broken roads, garbage, or damaged infrastructure. Gemini Vision auto-generates detailed issue reports.',
    color: '#06b6d4',
    gradient: 'from-cyan-600/20 to-cyan-600/5',
  },
  {
    icon: MapPin,
    title: 'Geographic Heatmap',
    desc: 'Interactive maps show demand clusters, hotspot villages, and priority zones to identify where help is needed most.',
    color: '#ef4444',
    gradient: 'from-red-600/20 to-red-600/5',
  },
  {
    icon: TrendingUp,
    title: 'Priority Engine',
    desc: 'A data-driven scoring algorithm combines citizen demand, population impact, infrastructure gaps, and government data.',
    color: '#f59e0b',
    gradient: 'from-amber-600/20 to-amber-600/5',
  },
  {
    icon: Shield,
    title: 'Public Transparency',
    desc: 'Citizens track approved projects, funding allocations, progress updates, and completion status in real time.',
    color: '#10b981',
    gradient: 'from-emerald-600/20 to-emerald-600/5',
  },
];

// ── How It Works Steps ──────────────────────────────────────
const HOW_STEPS = [
  {
    step: '01',
    title: 'Citizens Submit',
    desc: 'Text, voice, image, or GPS — in any Indian language. Anonymous submissions supported.',
    icon: MessageSquarePlus,
  },
  {
    step: '02',
    title: 'AI Processes',
    desc: 'Gemini extracts problem details, translates, scores urgency, and detects duplicates.',
    icon: Brain,
  },
  {
    step: '03',
    title: 'Priorities Surface',
    desc: 'The priority engine ranks issues by demand, impact, and infrastructure gaps.',
    icon: TrendingUp,
  },
  {
    step: '04',
    title: 'MPs Act',
    desc: 'Representatives get data-driven recommendations with budget estimates and timelines.',
    icon: CheckCircle,
  },
];

// ── Testimonials ────────────────────────────────────────────
const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    location: 'Pune, Maharashtra',
    text: 'I submitted a voice note in Marathi about our broken road. Within 2 weeks, it was approved for repair!',
    avatar: 'P',
    stars: 5,
  },
  {
    name: 'Rajesh Kumar',
    location: 'Lucknow, UP',
    text: 'The platform helped our entire village get clean water supply after years of complaints going unheard.',
    avatar: 'R',
    stars: 5,
  },
  {
    name: 'Anita Devi',
    location: 'Amritsar, Punjab',
    text: 'I just took a photo of the garbage dump near our school. The AI created a full report automatically!',
    avatar: 'A',
    stars: 5,
  },
];

// ── Language Tags ───────────────────────────────────────────
const LANGUAGES = ['English', 'हिन्दी', 'मराठी', 'ગુજરાતી', 'தமிழ்', 'ಕನ್ನಡ', 'বাংলা', 'ਪੰਜਾਬੀ'];

export default function LandingPage() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  // Auto-rotate testimonials
  useEffect(() => {
    const timer = setInterval(() => setCurrentTestimonial(p => (p + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(timer);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <PageWrapper noPadding>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen animated-gradient particle-bg flex items-center overflow-hidden">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-blue-600/10 blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-purple-600/10 blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-600/5 blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600/10 border border-blue-500/20 mb-6"
              >
                <Sparkles size={14} className="text-blue-400" />
                <span className="text-xs font-semibold text-blue-400">Build with AI Hackathon 2025</span>
              </motion.div>

              <h1 className="heading-xl text-white mb-6">
                AI-Powered{' '}
                <span className="gradient-text">Constituency</span>
                <br />Development Planning
              </h1>

              <p className="text-lg text-slate-300 leading-relaxed mb-8 max-w-lg">
                Citizens submit development requests through text, voice, or images.
                Our AI analyses submissions, detects hotspots, and recommends the
                highest-priority projects for your representatives.
              </p>

              {/* Language Tags */}
              <div className="flex flex-wrap gap-2 mb-8">
                {LANGUAGES.map(lang => (
                  <span key={lang} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 font-medium">
                    {lang}
                  </span>
                ))}
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/submit" className="btn-primary text-base px-6 py-3">
                  <MessageSquarePlus size={18} />
                  Submit Your Request
                </Link>
                <Link to="/dashboard" className="btn-secondary text-base px-6 py-3 border-white/20 text-white hover:bg-white/10">
                  <BarChart3 size={18} />
                  View Dashboard
                  <ArrowRight size={16} />
                </Link>
              </div>
            </motion.div>

            {/* Right — AI Illustration Card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
              className="hidden lg:block"
            >
              <div className="relative">
                {/* Main card */}
                <div className="glass-card-elevated p-6 gradient-border">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center ai-processing">
                      <Brain size={20} className="text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">AI Processing</div>
                      <div className="text-xs text-[var(--text-muted)]">Analysing citizen request…</div>
                    </div>
                    <div className="ml-auto flex gap-1">
                      {[0.2, 0.4, 0.6, 0.8, 1.0].map((delay, i) => (
                        <div key={i} className="voice-bar h-6" style={{ animationDelay: `${delay}s` }} />
                      ))}
                    </div>
                  </div>

                  {/* Mock analysis output */}
                  <div className="space-y-3 text-xs">
                    {[
                      { label: 'Problem', value: 'Broken road causing accidents', color: 'text-red-400' },
                      { label: 'Category', value: 'Roads & Infrastructure', color: 'text-amber-400' },
                      { label: 'Urgency', value: 'HIGH', color: 'text-orange-400' },
                      { label: 'Beneficiaries', value: '~3,400 residents', color: 'text-blue-400' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-elevated)]">
                        <span className="text-[var(--text-muted)]">{label}</span>
                        <span className={`font-semibold ${color}`}>{value}</span>
                      </div>
                    ))}
                    <div className="p-2 rounded-lg bg-blue-600/10 border border-blue-500/20">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[var(--text-muted)]">Priority Score</span>
                        <span className="font-bold text-blue-400">87/100</span>
                      </div>
                      <div className="w-full h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '87%' }}
                          transition={{ delay: 0.8, duration: 1.2, ease: 'easeOut' }}
                          className="h-full gradient-bg rounded-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating mini cards */}
                <motion.div
                  animate={{ y: [-8, 0, -8] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-8 -right-8 glass-card p-3 text-xs flex items-center gap-2"
                >
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                    <CheckCircle size={12} className="text-emerald-400" />
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Duplicate Detected</div>
                    <div className="text-[var(--text-muted)]">12 similar issues found</div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [8, 0, 8] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  className="absolute -bottom-6 -left-6 glass-card p-3 text-xs flex items-center gap-2"
                >
                  <Globe size={14} className="text-purple-400" />
                  <span className="text-[var(--text-secondary)]">Translated from <strong className="text-[var(--text-primary)]">हिन्दी</strong></span>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Scroll Indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          >
            <span className="text-xs text-slate-500">Scroll to explore</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-5 h-8 border-2 border-slate-600 rounded-full flex items-start justify-center pt-1"
            >
              <div className="w-1 h-2 bg-blue-400 rounded-full" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── STATS ────────────────────────────────────────────── */}
      <section className="py-16 bg-[var(--bg-card)] border-y border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {STATS.map(({ label, value, suffix, icon: Icon, color }) => (
              <motion.div key={label} variants={itemVariants} className="stat-card text-center">
                <div
                  className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center"
                  style={{ background: `${color}20` }}
                >
                  <Icon size={22} style={{ color }} />
                </div>
                <div className="heading-md mb-1" style={{ color }}>
                  <AnimatedCounter target={value} suffix={suffix} />
                </div>
                <div className="text-sm text-[var(--text-muted)]">{label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────── */}
      <section className="py-20 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="badge badge-primary mb-4 text-xs">Core Features</span>
            <h2 className="heading-lg text-[var(--text-primary)] mb-4">
              Everything Your{' '}
              <span className="gradient-text">Constituency Needs</span>
            </h2>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
              From voice submissions to AI-driven priority scoring, our platform
              bridges the gap between citizens and their representatives.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map(({ icon: Icon, title, desc, color, gradient }) => (
              <motion.div
                key={title}
                variants={itemVariants}
                whileHover={{ y: -4, scale: 1.02 }}
                className={`glass-card p-6 bg-gradient-to-br ${gradient} border-[var(--border)] hover:border-[var(--border-strong)] transition-all duration-300 cursor-default`}
              >
                <div
                  className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center"
                  style={{ background: `${color}20`, border: `1px solid ${color}30` }}
                >
                  <Icon size={22} style={{ color }} />
                </div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-2">{title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 bg-[var(--bg-card)] border-y border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="badge badge-purple mb-4">How It Works</span>
            <h2 className="heading-lg text-[var(--text-primary)]">
              From Voice to{' '}
              <span className="gradient-text">Action</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Connecting line */}
            <div className="absolute top-10 left-0 right-0 hidden lg:block">
              <div className="h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent mx-16" />
            </div>

            {HOW_STEPS.map(({ step, title, desc, icon: Icon }, idx) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
                className="relative text-center"
              >
                <div className="relative inline-flex mb-6">
                  <div className="w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center shadow-lg glow-primary">
                    <Icon size={28} className="text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[var(--bg-card)] border-2 border-blue-500 flex items-center justify-center text-xs font-bold text-blue-400">
                    {step}
                  </div>
                </div>
                <h3 className="font-bold text-[var(--text-primary)] mb-2">{title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed px-2">{desc}</p>
                {idx < HOW_STEPS.length - 1 && (
                  <ChevronRight className="hidden lg:block absolute top-8 -right-3 text-blue-500/40" size={24} />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <section className="py-20 bg-[var(--bg)] relative overflow-hidden">
        <div className="absolute inset-0 particle-bg" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <span className="badge badge-cyan mb-4">Citizen Stories</span>
            <h2 className="heading-lg text-[var(--text-primary)]">
              Real People, Real{' '}
              <span className="gradient-text">Impact</span>
            </h2>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentTestimonial}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="glass-card-elevated p-8 mb-8"
            >
              <div className="flex justify-center mb-4">
                {Array.from({ length: TESTIMONIALS[currentTestimonial].stars }).map((_, i) => (
                  <Star key={i} size={18} className="text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-lg text-[var(--text-secondary)] italic leading-relaxed mb-6">
                "{TESTIMONIALS[currentTestimonial].text}"
              </p>
              <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-white font-bold">
                  {TESTIMONIALS[currentTestimonial].avatar}
                </div>
                <div className="text-left">
                  <div className="font-semibold text-[var(--text-primary)] text-sm">
                    {TESTIMONIALS[currentTestimonial].name}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {TESTIMONIALS[currentTestimonial].location}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div className="flex justify-center gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentTestimonial(i)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i === currentTestimonial ? 'w-6 gradient-bg' : 'bg-[var(--border-strong)]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────── */}
      <section className="py-20 gradient-bg-full relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-40 h-40 rounded-full border-2 border-white" />
          <div className="absolute bottom-10 right-10 w-64 h-64 rounded-full border border-white" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 mb-6">
              <Zap size={14} className="text-yellow-300" />
              <span className="text-xs font-semibold text-white">Start Making a Difference Today</span>
            </div>
            <h2 className="heading-lg text-white mb-6">
              Your Voice Drives<br />Development Decisions
            </h2>
            <p className="text-blue-100 mb-8 leading-relaxed">
              Join thousands of citizens already shaping their constituencies.
              Submit in seconds, in your language, from anywhere.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/submit"
                className="px-8 py-3 rounded-full bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-all duration-200 flex items-center justify-center gap-2 shadow-xl"
              >
                <MessageSquarePlus size={16} />
                Submit Your First Request
              </Link>
              <Link
                to="/register"
                className="px-8 py-3 rounded-full bg-transparent border-2 border-white text-white font-bold text-sm hover:bg-white/10 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Play size={16} />
                Watch Demo
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </PageWrapper>
  );
}
