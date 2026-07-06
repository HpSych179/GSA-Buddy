'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { signInWithGoogle, onAuthStateSubscription, isMockMode } from '@/lib/firebase';
import { Shield, Sparkles, Wand2, Calendar, FileText, Share2, Film, AlertTriangle } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is already authenticated
    const unsubscribe = onAuthStateSubscription((currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        router.push('/dashboard');
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
      router.push('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any }
    }
  };

  const featureList = [
    {
      icon: Sparkles,
      color: 'text-google-blue',
      bgColor: 'bg-google-blue/10',
      title: 'Task Intelligence',
      desc: 'Instantly extracts tasks, deadlines, expected deliverables, and guidelines from your monthly PDF guides.'
    },
    {
      icon: Calendar,
      color: 'text-google-red',
      bgColor: 'bg-google-red/10',
      title: 'Event Planner Agent',
      desc: 'Generates detailed event concepts, agendas, logistics checklists, risk mitigation steps, and budgets.'
    },
    {
      icon: Share2,
      color: 'text-google-yellow',
      bgColor: 'bg-google-yellow/10',
      title: 'Marketing Campaigns',
      desc: 'Creates tailored posts for LinkedIn, Instagram, WhatsApp, and Telegram in Professional, Fun, or Technical tones.'
    },
    {
      icon: Film,
      color: 'text-google-green',
      bgColor: 'bg-google-green/10',
      title: 'Reel Script Creator',
      desc: 'Drafts storyboard concepts, hooks, voiceovers, camera angles, and text prompts for Kling, Hailuo, and Veo AI.'
    },
    {
      icon: Shield,
      color: 'text-google-blue',
      bgColor: 'bg-google-blue/10',
      title: 'Submission Validator',
      desc: 'Scans your deliverables, photos, links, and forms to ensure complete alignment with Google program rules.'
    },
    {
      icon: FileText,
      color: 'text-google-red',
      bgColor: 'bg-google-red/10',
      title: 'Report Generator',
      desc: 'Compiles all metrics and activity logs into structured Markdown, HTML, or PDF summaries ready for export.'
    }
  ];

  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex flex-col justify-between">
      {/* Decorative Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-google-blue/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-google-green/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-google-red/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-border glass sticky top-0 z-50 rounded-b-2xl">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5 items-center">
            <span className="w-3.5 h-3.5 rounded-full bg-google-blue animate-pulse" />
            <span className="w-3.5 h-3.5 rounded-full bg-google-red" />
            <span className="w-3.5 h-3.5 rounded-full bg-google-yellow" />
            <span className="w-3.5 h-3.5 rounded-full bg-google-green" />
          </div>
          <span className="font-semibold text-lg tracking-tight font-sans">
            GSA <span className="text-google-blue">Buddy</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs px-2.5 py-1 rounded-full bg-muted/10 text-muted font-medium">v1.0.0</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-12 md:py-20 flex flex-col md:grid md:grid-cols-12 gap-12 items-center">
        {/* Left Hero Area */}
        <motion.div 
          className="md:col-span-7 space-y-6 text-center md:text-left"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-google-blue/10 border border-google-blue/20 text-google-blue text-xs font-semibold">
            <Wand2 className="w-3.5 h-3.5" />
            Empowering Campus Leaders with AI
          </motion.div>
          
          <motion.h1 
            variants={itemVariants}
            className="text-4xl md:text-6xl font-bold tracking-tight text-foreground font-sans leading-[1.1]"
          >
            The AI Operating System for <br />
            <span className="bg-gradient-to-r from-google-blue via-google-red to-google-green bg-clip-text text-transparent">
              Google Student Ambassadors
            </span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-muted text-base md:text-lg max-w-2xl leading-relaxed">
            Stop manually reading event guides, drafting campaign posts, planning logistics, and validating receipts. Upload your Monthly Task Guide once, and watch your team of specialized AI agents execute the entire workflow from event conception to final reporting.
          </motion.p>
          
          {/* Dashboard Preview / Key metrics */}
          <motion.div variants={itemVariants} className="pt-6 grid grid-cols-3 gap-6 border-t border-border max-w-lg mx-auto md:mx-0">
            <div>
              <h3 className="text-2xl font-bold text-google-blue font-sans">6+</h3>
              <p className="text-xs text-muted">Specialized Agents</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-google-red font-sans">1-Click</h3>
              <p className="text-xs text-muted">Task Extraction</p>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-google-green font-sans">10x</h3>
              <p className="text-xs text-muted">Execution Speed</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Authentication Widget */}
        <motion.div 
          className="md:col-span-5 w-full max-w-md mx-auto"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] as any }}
        >
          <div className="border border-border rounded-3xl bg-card text-card-foreground p-8 shadow-2xl relative overflow-hidden">
            {/* Top color bars */}
            <div className="absolute top-0 left-0 right-0 h-1.5 flex">
              <div className="flex-1 bg-google-blue" />
              <div className="flex-1 bg-google-red" />
              <div className="flex-1 bg-google-yellow" />
              <div className="flex-1 bg-google-green" />
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-center mt-3 font-sans">Get Started</h2>
            <p className="text-muted text-sm text-center mt-2 mb-8">
              Sign in to GSA Buddy using your Google account to access your workspace.
            </p>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-google-red-light border border-google-red/20 text-google-red text-xs flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3.5 bg-foreground text-background hover:bg-foreground/90 disabled:bg-foreground/50 py-3.5 px-5 rounded-2xl font-semibold shadow-lg transition duration-200 cursor-pointer text-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Sign in with Google</span>
                </>
              )}
            </button>

            {isMockMode && (
              <div className="mt-6 p-4 rounded-2xl bg-google-blue-light border border-google-blue/15 text-google-blue text-xs flex gap-3">
                <Sparkles className="w-4 h-4 shrink-0 text-google-blue mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Local Developer Mode Active</p>
                  <p className="text-google-blue/80 leading-normal">
                    No Firebase credentials found. Logging in will use a simulated Google account, saving all state data locally in your browser's LocalStorage.
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </main>

      {/* Feature Grid Section */}
      <section className="w-full max-w-7xl mx-auto px-6 py-16 border-t border-border/80">
        <h2 className="text-2xl font-bold tracking-tight text-center mb-10 font-sans">
          Powered by a Suite of Specialized AI Agents
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featureList.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div 
                key={idx} 
                className="p-6 rounded-2xl border border-border bg-card hover:shadow-md transition-all duration-200"
              >
                <div className={`p-3 rounded-xl ${feat.bgColor} ${feat.color} w-fit mb-4`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold font-sans mb-2">{feat.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 text-center text-xs text-muted border-t border-border/60">
        <p>© 2026 GSA Buddy. Built for Google Student Ambassadors & Student Communities worldwide.</p>
      </footer>
    </div>
  );
}
