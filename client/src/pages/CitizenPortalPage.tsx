import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  MessageSquare, Mic, Image, MapPin, ChevronRight, ChevronLeft,
  Send, Square, CheckCircle, Brain, Loader2, X, Upload,
  Globe, EyeOff, AlertCircle, Sparkles,
} from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { useAuth } from '@/contexts/AuthContext';
import { addSuggestion } from '@/firebase/firestore';
import { uploadSuggestionImage, uploadVoiceRecording } from '@/firebase/storage';
import { analyseSuggestion, analyseImage, transcribeAudio } from '@/ai/geminiService';
import { CATEGORIES, STATES, DISTRICTS, LANGUAGES } from '@/config/constants';
import { cn, detectScriptLanguage, generateId } from '@/utils';
import type { Category, AIAnalysis } from '@/types';

// ── Step config ─────────────────────────────────────────────
const STEPS = [
  { id: 'type', label: 'Submission Type' },
  { id: 'content', label: 'Your Request' },
  { id: 'location', label: 'Location' },
  { id: 'review', label: 'AI Review' },
];

type SubmissionTab = 'text' | 'voice' | 'image';

interface FormState {
  tab: SubmissionTab;
  text: string;
  voiceBlob: Blob | null;
  voiceTranscript: string;
  images: File[];
  imageUrls: string[];
  category: Category | '';
  village: string;
  district: string;
  constituency: string;
  state: string;
  language: string;
  isAnonymous: boolean;
  useGPS: boolean;
  gpsLat: number | null;
  gpsLng: number | null;
}

export default function CitizenPortalPage() {
  const navigate = useNavigate();
  const { firebaseUser, isAuthenticated } = useAuth();
  const [step, setStep] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [form, setForm] = useState<FormState>({
    tab: 'text',
    text: '',
    voiceBlob: null,
    voiceTranscript: '',
    images: [],
    imageUrls: [],
    category: '',
    village: '',
    district: '',
    constituency: '',
    state: '',
    language: 'en',
    isAnonymous: false,
    useGPS: false,
    gpsLat: null,
    gpsLng: null,
  });

  const update = (patch: Partial<FormState>) => setForm(prev => ({ ...prev, ...patch }));

  // ── GPS ──────────────────────────────────────────────────
  const getGPS = async () => {
    if (!navigator.geolocation) { toast.error('GPS not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      pos => {
        update({ useGPS: true, gpsLat: pos.coords.latitude, gpsLng: pos.coords.longitude });
        toast.success('Location captured!');
      },
      () => toast.error('Could not get GPS location')
    );
  };

  // ── Voice Recording ──────────────────────────────────────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = e => chunksRef.current.push(e.data);
      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        update({ voiceBlob: blob });
        stream.getTracks().forEach(t => t.stop());
        // Auto-transcribe
        try {
          toast.promise(
            transcribeAudio(blob).then(r => update({ voiceTranscript: r.transcript, language: r.language })),
            { loading: 'Transcribing…', success: 'Transcript ready!', error: 'Transcription failed' }
          );
        } catch { /* handled by toast */ }
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => setRecordingSeconds(s => s + 1), 1000);
    } catch {
      toast.error('Could not access microphone');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
  };

  // ── Image Handling ───────────────────────────────────────
  const handleImages = useCallback((files: FileList | null) => {
    if (!files) return;
    const valid = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 5);
    const previews = valid.map(f => URL.createObjectURL(f));
    update({ images: [...form.images, ...valid].slice(0, 5), imageUrls: [...form.imageUrls, ...previews].slice(0, 5) });
  }, [form.images, form.imageUrls]);

  // ── Language Detection ───────────────────────────────────
  const handleTextChange = (text: string) => {
    const detected = detectScriptLanguage(text);
    update({ text, language: detected });
  };

  // ── AI Processing ────────────────────────────────────────
  const processWithAI = async () => {
    if (!form.village || !form.district) { toast.error('Please fill in location details'); return; }
    setProcessing(true);
    try {
      const textToProcess = form.tab === 'text' ? form.text :
        form.tab === 'voice' ? form.voiceTranscript : form.text;

      if (!textToProcess.trim() && form.images.length === 0) {
        toast.error('Please add some content'); return;
      }

      let imageResult = null;
      if (form.images.length > 0) {
        imageResult = await analyseImage(form.images[0]);
      }

      const analysis = await analyseSuggestion(
        textToProcess || imageResult?.description || 'Image submission',
        form.village,
        form.district
      );

      const fullAnalysis: AIAnalysis = {
        extractedProblem: analysis.extractedProblem,
        extractedLocation: analysis.extractedLocation,
        category: analysis.category,
        urgency: analysis.urgency,
        estimatedBeneficiaries: analysis.estimatedBeneficiaries,
        keywords: analysis.keywords,
        shortSummary: analysis.shortSummary,
        detailedSummary: analysis.detailedSummary,
        sentiment: analysis.sentiment,
        priorityScore: analysis.priorityScore,
        fakeProbability: analysis.fakeProbability,
        isDuplicate: false,
        confidence: analysis.confidence,
        imageAnalysis: imageResult ? {
          detectedIssues: imageResult.detectedIssues,
          severity: imageResult.severity,
          description: imageResult.description,
          recommendations: imageResult.recommendations,
        } : undefined,
        translatedText: analysis.translatedText,
        originalLanguage: analysis.originalLanguage,
      };

      // Auto-set category from AI
      if (!form.category) update({ category: analysis.category });
      setAiAnalysis(fullAnalysis);
      setStep(3);
      toast.success('AI analysis complete!');
    } catch (err) {
      toast.error('AI processing failed. Please try again.');
      console.error(err);
    } finally {
      setProcessing(false);
    }
  };

  // ── Submit ───────────────────────────────────────────────
  const submitSuggestion = async () => {
    if (!aiAnalysis) return;
    setSubmitting(true);
    try {
      const id = generateId();
      // Upload images to Firebase Storage
      const uploadedUrls: string[] = [];
      for (let i = 0; i < form.images.length; i++) {
        const url = await uploadSuggestionImage(form.images[i], id, i);
        uploadedUrls.push(url);
      }
      // Upload voice if exists
      let voiceUrl: string | undefined;
      if (form.voiceBlob) {
        voiceUrl = await uploadVoiceRecording(form.voiceBlob, id);
      }

      await addSuggestion({
        userId: form.isAnonymous ? undefined : firebaseUser?.uid,
        isAnonymous: form.isAnonymous,
        type: form.tab === 'text' ? 'text' : form.tab === 'voice' ? 'voice' : form.images.length > 0 ? 'image' : 'text',
        originalText: form.text || undefined,
        voiceTranscript: voiceUrl ? form.voiceTranscript : undefined,
        imageUrls: uploadedUrls.length > 0 ? uploadedUrls : undefined,
        originalLanguage: form.language,
        translatedText: aiAnalysis.translatedText,
        category: (form.category as Category) || aiAnalysis.category,
        village: form.village,
        district: form.district,
        constituency: form.constituency || form.district,
        state: form.state,
        location: form.gpsLat && form.gpsLng ? { lat: form.gpsLat, lng: form.gpsLng } : undefined,
        status: 'pending',
        aiAnalysis,
        upvotes: 0,
        viewCount: 0,
      });

      toast.success('Submission received! Thank you for your voice.');
      navigate('/transparency');
    } catch (err) {
      toast.error('Submission failed. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const canGoNext = () => {
    if (step === 0) return true;
    if (step === 1) {
      if (form.tab === 'text') return form.text.trim().length > 10;
      if (form.tab === 'voice') return !!form.voiceBlob;
      if (form.tab === 'image') return form.images.length > 0;
    }
    if (step === 2) return form.village.trim().length > 0 && form.district.trim().length > 0;
    return true;
  };

  return (
    <PageWrapper>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="inline-flex items-center gap-2 badge badge-primary mb-4">
            <Sparkles size={12} /> Citizen Portal
          </div>
          <h1 className="heading-lg text-[var(--text-primary)] mb-2">Submit Your Request</h1>
          <p className="text-[var(--text-secondary)] text-sm">
            AI will analyse and prioritise your submission automatically
          </p>
        </motion.div>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute top-4 left-0 right-0 h-px bg-[var(--border)] -z-0" />
          {STEPS.map((s, i) => (
            <div key={s.id} className="relative z-10 flex flex-col items-center gap-1.5">
              <motion.div
                animate={{
                  scale: i === step ? 1.1 : 1,
                  background: i <= step ? 'linear-gradient(135deg, #1a56db, #7c3aed)' : 'var(--bg-elevated)',
                  border: i === step ? '2px solid #7c3aed' : '2px solid var(--border)',
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
              >
                {i < step ? <CheckCircle size={14} /> : i + 1}
              </motion.div>
              <span className="text-xs text-[var(--text-muted)] hidden sm:block">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}
            className="glass-card p-6 mb-6"
          >
            {/* STEP 0: Type Selection */}
            {step === 0 && (
              <div>
                <h2 className="font-semibold text-[var(--text-primary)] mb-4">How would you like to submit?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { type: 'text' as const, icon: MessageSquare, label: 'Text', desc: 'Type your request in any language' },
                    { type: 'voice' as const, icon: Mic, label: 'Voice', desc: 'Record a voice message' },
                    { type: 'image' as const, icon: Image, label: 'Image', desc: 'Upload a photo of the issue' },
                  ].map(({ type, icon: Icon, label, desc }) => (
                    <motion.button
                      key={type}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => update({ tab: type })}
                      className={cn(
                        'p-4 rounded-xl border-2 text-left transition-all duration-200',
                        form.tab === type
                          ? 'border-blue-500 bg-blue-500/10'
                          : 'border-[var(--border)] hover:border-[var(--border-strong)] bg-[var(--bg-elevated)]'
                      )}
                    >
                      <div className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center mb-3',
                        form.tab === type ? 'gradient-bg' : 'bg-[var(--bg-card)]'
                      )}>
                        <Icon size={18} className={form.tab === type ? 'text-white' : 'text-[var(--text-secondary)]'} />
                      </div>
                      <div className="font-semibold text-sm text-[var(--text-primary)]">{label}</div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">{desc}</div>
                    </motion.button>
                  ))}
                </div>

                {/* Language + Anonymous */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      <Globe size={12} className="inline mr-1" /> Your Language
                    </label>
                    <select
                      value={form.language}
                      onChange={e => update({ language: e.target.value })}
                      className="input-base"
                    >
                      {LANGUAGES.map(l => (
                        <option key={l.code} value={l.code}>{l.nativeLabel} ({l.label})</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]">
                    <div className="mt-0.5">
                      <EyeOff size={16} className="text-[var(--text-muted)]" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-[var(--text-primary)]">Anonymous Submission</div>
                      <div className="text-xs text-[var(--text-muted)] mb-2">Your identity won't be revealed</div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.isAnonymous}
                          onChange={e => update({ isAnonymous: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-[var(--border-strong)] peer-focus:ring-2 ring-blue-500 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 1: Content */}
            {step === 1 && (
              <div>
                <h2 className="font-semibold text-[var(--text-primary)] mb-4">
                  {form.tab === 'text' ? 'Describe Your Request' :
                   form.tab === 'voice' ? 'Record Your Voice' : 'Upload Image(s)'}
                </h2>

                {form.tab === 'text' && (
                  <div>
                    <textarea
                      value={form.text}
                      onChange={e => handleTextChange(e.target.value)}
                      placeholder="Describe the problem or development need in your area. You can write in Hindi, Marathi, Gujarati, or any Indian language..."
                      rows={6}
                      className="input-base resize-none leading-relaxed"
                    />
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-[var(--text-muted)]">
                        {form.text.length} characters
                      </span>
                      {form.text && (
                        <span className="text-xs text-blue-400">
                          Detected: {LANGUAGES.find(l => l.code === form.language)?.label ?? form.language}
                        </span>
                      )}
                    </div>

                    <div className="mt-4">
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Category (optional — AI will detect)</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {Object.entries(CATEGORIES).map(([key, { label, icon }]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => update({ category: key as Category })}
                            className={cn(
                              'px-2 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all border',
                              form.category === key
                                ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                                : 'border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--text-secondary)]'
                            )}
                          >
                            <span>{icon}</span> {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {form.tab === 'voice' && (
                  <div className="text-center py-6">
                    <div className="relative inline-flex items-center justify-center mb-6">
                      {isRecording && (
                        <div className="absolute inset-0 rounded-full border-4 border-red-500/30 animate-ping" />
                      )}
                      <button
                        onClick={isRecording ? stopRecording : startRecording}
                        className={cn(
                          'w-24 h-24 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-200',
                          isRecording ? 'bg-red-500 hover:bg-red-600 scale-95' : 'gradient-bg hover:scale-105'
                        )}
                      >
                        {isRecording ? <Square size={28} /> : <Mic size={32} />}
                      </button>
                    </div>

                    {isRecording && (
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <div className="flex gap-1 items-end h-8">
                          {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="voice-bar" style={{ height: `${Math.random() * 24 + 8}px` }} />
                          ))}
                        </div>
                        <span className="text-red-400 font-mono text-sm">
                          {String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:
                          {String(recordingSeconds % 60).padStart(2, '0')}
                        </span>
                      </div>
                    )}

                    <p className="text-sm text-[var(--text-secondary)] mb-4">
                      {isRecording ? 'Recording… click to stop' : form.voiceBlob ? 'Recording saved! You can re-record.' : 'Click the microphone to start recording'}
                    </p>

                    {form.voiceTranscript && (
                      <div className="text-left p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle size={14} className="text-emerald-400" />
                          <span className="text-xs font-semibold text-emerald-400">AI Transcript</span>
                        </div>
                        <p className="text-sm text-[var(--text-secondary)]">{form.voiceTranscript}</p>
                      </div>
                    )}
                  </div>
                )}

                {form.tab === 'image' && (
                  <div>
                    <label
                      className="flex flex-col items-center justify-center border-2 border-dashed border-[var(--border)] rounded-xl p-8 cursor-pointer hover:border-blue-500 hover:bg-blue-500/5 transition-all duration-200"
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => { e.preventDefault(); handleImages(e.dataTransfer.files); }}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={e => handleImages(e.target.files)}
                      />
                      <Upload size={32} className="text-[var(--text-muted)] mb-3" />
                      <p className="text-sm font-medium text-[var(--text-primary)]">Drop images here or click to upload</p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">Up to 5 images, JPEG/PNG/WebP</p>
                    </label>

                    {form.imageUrls.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                        {form.imageUrls.map((url, i) => (
                          <div key={i} className="relative aspect-square rounded-lg overflow-hidden">
                            <img src={url} alt="" className="w-full h-full object-cover" />
                            <button
                              onClick={() => update({
                                images: form.images.filter((_, j) => j !== i),
                                imageUrls: form.imageUrls.filter((_, j) => j !== i),
                              })}
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center"
                            >
                              <X size={10} className="text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-4">
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                        Additional description (optional)
                      </label>
                      <textarea
                        value={form.text}
                        onChange={e => handleTextChange(e.target.value)}
                        placeholder="Describe what's in the image..."
                        rows={2}
                        className="input-base resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Location */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-semibold text-[var(--text-primary)] mb-4">Where is this issue?</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">State</label>
                    <select
                      value={form.state}
                      onChange={e => update({ state: e.target.value, district: '', constituency: '' })}
                      className="input-base"
                    >
                      <option value="">Select state…</option>
                      {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">District *</label>
                    <select
                      value={form.district}
                      onChange={e => update({ district: e.target.value })}
                      className="input-base"
                    >
                      <option value="">Select district…</option>
                      {(form.state ? DISTRICTS[form.state] ?? [] : []).map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Village / Area *</label>
                    <input
                      type="text"
                      value={form.village}
                      onChange={e => update({ village: e.target.value })}
                      placeholder="e.g. Hadapsar"
                      className="input-base"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Constituency</label>
                    <input
                      type="text"
                      value={form.constituency}
                      onChange={e => update({ constituency: e.target.value })}
                      placeholder="e.g. Pune South"
                      className="input-base"
                    />
                  </div>
                </div>

                <button
                  onClick={getGPS}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all',
                    form.useGPS
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                      : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-blue-500'
                  )}
                >
                  <MapPin size={14} />
                  {form.useGPS
                    ? `GPS: ${form.gpsLat?.toFixed(4)}, ${form.gpsLng?.toFixed(4)}`
                    : 'Add GPS Location (optional)'}
                </button>
              </div>
            )}

            {/* STEP 3: AI Review */}
            {step === 3 && aiAnalysis && (
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                    <Brain size={20} className="text-white" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-[var(--text-primary)]">AI Analysis Complete</h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Confidence: {Math.round(aiAnalysis.confidence * 100)}%
                    </p>
                  </div>
                  <div className="ml-auto">
                    <div className="score-ring" style={{ '--score': aiAnalysis.priorityScore } as React.CSSProperties}>
                      <span className="relative z-10 text-xs font-bold text-[var(--text-primary)]">{aiAnalysis.priorityScore}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]">
                    <div className="text-xs text-[var(--text-muted)] mb-1">Problem Identified</div>
                    <div className="text-[var(--text-primary)] font-medium">{aiAnalysis.extractedProblem}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Category', value: CATEGORIES[aiAnalysis.category]?.label ?? aiAnalysis.category },
                      { label: 'Urgency', value: aiAnalysis.urgency.toUpperCase() },
                      { label: 'Est. Beneficiaries', value: aiAnalysis.estimatedBeneficiaries.toLocaleString() },
                      { label: 'Priority Score', value: `${aiAnalysis.priorityScore}/100` },
                    ].map(({ label, value }) => (
                      <div key={label} className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]">
                        <div className="text-xs text-[var(--text-muted)]">{label}</div>
                        <div className="font-semibold text-[var(--text-primary)] mt-0.5">{value}</div>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]">
                    <div className="text-xs text-[var(--text-muted)] mb-1">Summary</div>
                    <p className="text-[var(--text-secondary)]">{aiAnalysis.shortSummary}</p>
                  </div>

                  {aiAnalysis.imageAnalysis && (
                    <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Image size={14} className="text-purple-400" />
                        <span className="text-xs font-semibold text-purple-400">Vision Analysis</span>
                      </div>
                      <ul className="list-disc list-inside text-xs text-[var(--text-secondary)] space-y-1">
                        {aiAnalysis.imageAnalysis.detectedIssues.map(i => <li key={i}>{i}</li>)}
                      </ul>
                    </div>
                  )}

                  {aiAnalysis.fakeProbability > 0.5 && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
                      <AlertCircle size={14} className="text-amber-400" />
                      <span className="text-xs text-amber-400">
                        AI flagged this as potentially non-genuine ({Math.round(aiAnalysis.fakeProbability * 100)}% confidence). It will be reviewed by moderators.
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {aiAnalysis.keywords.map(kw => (
                      <span key={kw} className="badge badge-primary">{kw}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-40"
          >
            <ChevronLeft size={16} /> Back
          </button>

          {step < 2 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={!canGoNext()}
              className="btn-primary flex items-center gap-2 disabled:opacity-40"
            >
              Next <ChevronRight size={16} />
            </button>
          ) : step === 2 ? (
            <button
              onClick={processWithAI}
              disabled={processing || !canGoNext()}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              {processing ? (
                <><Loader2 size={16} className="animate-spin" /> Analysing…</>
              ) : (
                <><Brain size={16} /> Analyse with AI</>
              )}
            </button>
          ) : (
            <button
              onClick={submitSuggestion}
              disabled={submitting}
              className="btn-primary flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <><Loader2 size={16} className="animate-spin" /> Submitting…</>
              ) : (
                <><Send size={16} /> Submit Request</>
              )}
            </button>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
