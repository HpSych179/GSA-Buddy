import { useState, useEffect, useRef } from 'react';
import { Task, runAgentStream } from '@/lib/api';
import { 
  Play, 
  RotateCw, 
  Terminal, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  ChevronDown, 
  Copy, 
  Download,
  Calendar,
  Share2,
  Film,
  ShieldAlert,
  FileBarChart2,
  Palette,
  Users,
  BarChart4
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AgentWorkspaceProps {
  tasks: Task[];
  selectedTaskId: string;
  setSelectedTaskId: (id: string) => void;
  sessionId: string;
  userId: string;
}

interface AgentState {
  status: 'idle' | 'running' | 'completed' | 'failed';
  logs: string[];
  output: any | null;
}

export default function AgentWorkspace({
  tasks,
  selectedTaskId,
  setSelectedTaskId,
  sessionId,
  userId
}: AgentWorkspaceProps) {
  
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [marketingTone, setMarketingTone] = useState<'Professional' | 'Friendly' | 'Technical' | 'Fun'>('Professional');
  
  // Track running state for each agent
  const [agentsState, setAgentsState] = useState<Record<string, AgentState>>({
    TaskIntelligenceAgent: { status: 'completed', logs: ['Guide parsed on upload.', 'Extracted 3 tasks.'], output: tasks },
    EventPlannerAgent: { status: 'idle', logs: [], output: null },
    MarketingAgent: { status: 'idle', logs: [], output: null },
    ReelCreatorAgent: { status: 'idle', logs: [], output: null },
    SubmissionValidator: { status: 'idle', logs: [], output: null },
    ReportGenerator: { status: 'idle', logs: [], output: null }
  });

  const [activeTab, setActiveTab] = useState<Record<string, 'result' | 'logs'>>({
    TaskIntelligenceAgent: 'result',
    EventPlannerAgent: 'result',
    MarketingAgent: 'result',
    ReelCreatorAgent: 'result',
    SubmissionValidator: 'result',
    ReportGenerator: 'result'
  });

  const logEndRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const task = tasks.find(t => t.id === selectedTaskId);
    if (task) {
      setActiveTask(task);
    } else if (tasks.length > 0) {
      setActiveTask(tasks[0]);
      setSelectedTaskId(tasks[0].id);
    }
  }, [selectedTaskId, tasks, setSelectedTaskId]);

  // Scroll logs terminal to bottom when logs update
  const scrollToBottom = (agentKey: string) => {
    logEndRefs.current[agentKey]?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRunAgent = async (agentKey: string) => {
    // Reset state for this agent
    setAgentsState(prev => ({
      ...prev,
      [agentKey]: { status: 'running', logs: ['Initiating ADK agent...', 'Acquiring session context...'], output: null }
    }));
    setActiveTab(prev => ({ ...prev, [agentKey]: 'logs' }));

    const toneArg = agentKey === 'MarketingAgent' ? { tone: marketingTone } : {};

    try {
      await runAgentStream(
        agentKey,
        sessionId,
        userId,
        selectedTaskId,
        toneArg,
        (event) => {
          if (event.type === 'log') {
            setAgentsState(prev => {
              const currentLogs = prev[agentKey].logs;
              // Prevent duplicate logs
              if (currentLogs[currentLogs.length - 1] === event.content) return prev;
              
              const updated = {
                ...prev,
                [agentKey]: {
                  ...prev[agentKey],
                  logs: [...currentLogs, `[${new Date().toLocaleTimeString()}] ${event.content}`]
                }
              };
              setTimeout(() => scrollToBottom(agentKey), 50);
              return updated;
            });
          } else if (event.type === 'status') {
            setAgentsState(prev => ({
              ...prev,
              [agentKey]: {
                ...prev[agentKey],
                status: event.status
              }
            }));
          } else if (event.type === 'result') {
            setAgentsState(prev => ({
              ...prev,
              [agentKey]: {
                ...prev[agentKey],
                status: 'completed',
                output: event.output
              }
            }));
            setActiveTab(prev => ({ ...prev, [agentKey]: 'result' }));
          }
        }
      );
    } catch (error) {
      console.error(error);
      setAgentsState(prev => ({
        ...prev,
        [agentKey]: {
          ...prev[agentKey],
          status: 'failed',
          logs: [...prev[agentKey].logs, `[ERROR] Execution failed: ${error}`]
        }
      }));
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const agentsList = [
    {
      key: 'EventPlannerAgent',
      name: 'Event Planner Agent',
      desc: 'Generates concepts, step-by-step agendas, timelines, and logistical checks for workshops.',
      icon: Calendar,
      color: 'text-google-blue bg-google-blue/10 border-google-blue/20',
      actionNode: null
    },
    {
      key: 'MarketingAgent',
      name: 'Marketing Campaign Agent',
      desc: 'Drafts promotional content tailored for social platforms in multiple brand voices.',
      icon: Share2,
      color: 'text-google-red bg-google-red/10 border-google-red/20',
      actionNode: (
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted font-bold">Tone:</span>
          <select 
            value={marketingTone} 
            onChange={(e: any) => setMarketingTone(e.target.value)}
            className="text-[10px] bg-background border border-border px-2 py-1 rounded-lg focus:outline-none focus:border-google-blue"
          >
            <option>Professional</option>
            <option>Friendly</option>
            <option>Technical</option>
            <option>Fun</option>
          </select>
        </div>
      )
    },
    {
      key: 'ReelCreatorAgent',
      name: 'Reel Storyboard Agent',
      desc: 'Creates Instagram Reel storyboard concept cards, visual scripts, and AI video generator prompts.',
      icon: Film,
      color: 'text-google-yellow bg-google-yellow/10 border-google-yellow/20',
      actionNode: null
    }
  ];

  const placeholderAgents = [
    { name: 'Design Assistant Agent', desc: 'Generates certificate templates, standees, and poster prompts for Imagen.', icon: Palette, color: 'text-google-green bg-google-green/10' },
    { name: 'Community Engagement Agent', desc: 'Automates student WhatsApp/Telegram event reminders and feedback blasts.', icon: Users, color: 'text-google-blue bg-google-blue/10' },
    { name: 'Social Analytics Agent', desc: 'Ingests attendance sheet numbers and social metrics, outputting charts.', icon: BarChart4, color: 'text-google-red bg-google-red/10' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans">AI Agent Workspace</h2>
          <p className="text-xs text-muted">Coordinate specialized AI employees to automate tasks for the selected activity guide.</p>
        </div>
        
        {/* Task Selector */}
        <div className="flex items-center gap-3 bg-card border border-border px-4 py-2 rounded-2xl shadow-sm shrink-0">
          <span className="text-xs font-bold text-muted font-sans">Active Task:</span>
          <select
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="text-xs font-semibold bg-transparent border-none focus:outline-none pr-6 cursor-pointer text-foreground"
          >
            {tasks.map(t => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {agentsList.map((agent) => {
          const Icon = agent.icon;
          const state = agentsState[agent.key] || { status: 'idle', logs: [], output: null };
          const tab = activeTab[agent.key] || 'result';
          
          return (
            <div 
              key={agent.key} 
              className="border border-border rounded-3xl bg-card text-card-foreground p-6 shadow-sm flex flex-col gap-5 relative overflow-hidden"
            >
              {/* Agent Card Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/60">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-2xl border ${agent.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold font-sans text-foreground flex items-center gap-2">
                      {agent.name}
                      {state.status === 'running' && (
                        <span className="w-2 h-2 bg-google-blue rounded-full animate-ping" />
                      )}
                    </h3>
                    <p className="text-xs text-muted max-w-lg leading-relaxed">{agent.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                  {agent.actionNode}
                  
                  {state.status === 'idle' ? (
                    <button
                      onClick={() => handleRunAgent(agent.key)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-bold shadow-sm transition cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Run Agent</span>
                    </button>
                  ) : state.status === 'running' ? (
                    <button
                      disabled
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-google-blue/15 text-google-blue text-xs font-bold transition cursor-not-allowed border border-google-blue/10"
                    >
                      <div className="w-3.5 h-3.5 border-2 border-google-blue border-t-transparent rounded-full animate-spin" />
                      <span>Thinking...</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleRunAgent(agent.key)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-background hover:bg-muted/10 text-foreground text-xs font-bold transition cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-muted" />
                      <span>Rerun Agent</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Agent Console / Output area */}
              {state.status !== 'idle' && (
                <div className="space-y-3">
                  {/* Console Tabs */}
                  <div className="flex gap-2 border-b border-border/40 pb-2">
                    <button
                      onClick={() => setActiveTab(prev => ({ ...prev, [agent.key]: 'result' }))}
                      className={`text-xs font-bold pb-1.5 border-b-2 px-1 cursor-pointer transition ${
                        tab === 'result' ? 'border-google-blue text-google-blue' : 'border-transparent text-muted hover:text-foreground'
                      }`}
                    >
                      Output Result
                    </button>
                    <button
                      onClick={() => setActiveTab(prev => ({ ...prev, [agent.key]: 'logs' }))}
                      className={`text-xs font-bold pb-1.5 border-b-2 px-1 cursor-pointer transition ${
                        tab === 'logs' ? 'border-google-blue text-google-blue' : 'border-transparent text-muted hover:text-foreground'
                      }`}
                    >
                      Thinking Logs
                    </button>
                  </div>

                  {/* Tab Contents */}
                  <div className="min-h-[150px] relative">
                    {tab === 'logs' && (
                      <div className="w-full bg-slate-950 dark:bg-slate-900 border border-slate-800 text-slate-200 rounded-2xl p-4 font-mono text-[10px] h-48 overflow-y-auto space-y-1.5 scrollbar-thin">
                        <div className="text-google-blue font-bold">GSA BUDDY AI AGENT ENGINE V1.0</div>
                        {state.logs.map((log, lIdx) => (
                          <div key={lIdx} className="leading-relaxed whitespace-pre-wrap">{log}</div>
                        ))}
                        {state.status === 'running' && (
                          <div className="text-google-blue flex items-center gap-1.5 animate-pulse">
                            <span>▋</span>
                            <span className="text-[9px]">Agent thinking...</span>
                          </div>
                        )}
                        <div ref={el => { logEndRefs.current[agent.key] = el; }} />
                      </div>
                    )}

                    {tab === 'result' && (
                      <div className="p-5 rounded-2xl bg-muted/5 border border-border/80 min-h-[120px] flex items-center justify-center">
                        {state.status === 'running' && (
                          <div className="text-center space-y-3">
                            <div className="w-8 h-8 border-4 border-google-blue/20 border-t-google-blue rounded-full animate-spin mx-auto" />
                            <p className="text-xs text-muted animate-pulse">Running planning routines. Writing outputs...</p>
                          </div>
                        )}
                        
                        {state.status === 'failed' && (
                          <div className="text-center space-y-2 text-google-red">
                            <AlertCircle className="w-8 h-8 mx-auto" />
                            <p className="text-xs font-bold">Execution Failed</p>
                          </div>
                        )}

                        {state.status === 'completed' && state.output && (
                          <div className="w-full text-xs text-foreground space-y-4">
                            {/* Custom formatting for Event Planner Agent */}
                            {agent.key === 'EventPlannerAgent' && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                  <div>
                                    <h4 className="font-bold text-google-blue">Event Concept</h4>
                                    <p className="text-muted leading-relaxed mt-0.5">{state.output.concept}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-google-red">Budget & Resources</h4>
                                    <p className="text-muted mt-0.5"><span className="font-semibold">Budget:</span> {state.output.budget}</p>
                                    <ul className="list-disc pl-4 text-muted mt-1 space-y-0.5">
                                      {state.output.resources?.map((r: string, idx: number) => (
                                        <li key={idx}>{r}</li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                                <div className="space-y-3">
                                  <h4 className="font-bold text-google-green">Event Agenda</h4>
                                  <div className="divide-y divide-border/60 border border-border/60 rounded-xl overflow-hidden bg-background">
                                    {state.output.agenda?.map((a: any, idx: number) => (
                                      <div key={idx} className="flex justify-between p-2 hover:bg-muted/5 transition">
                                        <span className="font-semibold text-muted text-[10px] shrink-0 w-28">{a.time}</span>
                                        <span className="text-[10px] text-foreground text-right">{a.item}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Custom formatting for Marketing Agent */}
                            {agent.key === 'MarketingAgent' && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="border border-border/80 rounded-xl p-4 bg-background flex flex-col justify-between">
                                  <div>
                                    <h4 className="font-bold text-google-blue flex items-center justify-between mb-2">
                                      <span>LinkedIn Post</span>
                                      <button 
                                        onClick={() => handleCopyText(state.output.linkedIn)} 
                                        className="p-1 hover:bg-muted/10 rounded-lg text-muted hover:text-foreground cursor-pointer"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                      </button>
                                    </h4>
                                    <p className="text-[10px] text-muted whitespace-pre-wrap leading-relaxed">{state.output.linkedIn}</p>
                                  </div>
                                </div>
                                <div className="border border-border/80 rounded-xl p-4 bg-background flex flex-col justify-between">
                                  <div>
                                    <h4 className="font-bold text-google-green flex items-center justify-between mb-2">
                                      <span>WhatsApp Announcement</span>
                                      <button 
                                        onClick={() => handleCopyText(state.output.whatsapp)} 
                                        className="p-1 hover:bg-muted/10 rounded-lg text-muted hover:text-foreground cursor-pointer"
                                      >
                                        <Copy className="w-3.5 h-3.5" />
                                      </button>
                                    </h4>
                                    <p className="text-[10px] text-muted whitespace-pre-wrap leading-relaxed">{state.output.whatsapp}</p>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Custom formatting for Reel Creator Agent */}
                            {agent.key === 'ReelCreatorAgent' && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="bg-background border border-border/80 rounded-xl p-4">
                                    <h4 className="font-bold text-google-yellow">Hook Idea</h4>
                                    <p className="text-muted leading-relaxed mt-1">{state.output.hook}</p>
                                  </div>
                                  <div className="bg-background border border-border/80 rounded-xl p-4">
                                    <h4 className="font-bold text-google-blue">Music Suggestion</h4>
                                    <p className="text-muted leading-relaxed mt-1">{state.output.musicSuggestion}</p>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <h4 className="font-bold text-foreground">Visual Storyboard Script</h4>
                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    {state.output.storyboard?.map((s: any, idx: number) => (
                                      <div key={idx} className="bg-background border border-border/60 rounded-xl p-3 space-y-1.5 flex flex-col justify-between">
                                        <div>
                                          <div className="text-[9px] px-2 py-0.5 rounded-full bg-google-blue/10 text-google-blue font-bold w-fit">Scene {s.scene}</div>
                                          <p className="font-semibold text-foreground text-[10px] mt-1.5">{s.voiceover}</p>
                                          <p className="text-[9px] text-muted mt-1 leading-normal">Visual: {s.visual}</p>
                                        </div>
                                        <div className="text-[8px] text-muted pt-2 border-t border-border/40 flex justify-between">
                                          <span>Camera: {s.camera}</span>
                                          <span className="font-bold">{s.duration}</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Placeholders for future implementations */}
      <div className="pt-6 border-t border-border/60">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted font-sans mb-4">Upcoming Agents (Mock Interface)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {placeholderAgents.map((ph, idx) => {
            const PHIcon = ph.icon;
            return (
              <div 
                key={idx} 
                className="p-5 rounded-2xl border border-border bg-card/40 opacity-70 text-card-foreground hover:opacity-90 transition"
              >
                <div className={`p-2.5 rounded-xl ${ph.color} w-fit mb-3`}>
                  <PHIcon className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold font-sans">{ph.name}</h4>
                <p className="text-[10px] text-muted leading-relaxed mt-1">{ph.desc}</p>
                <span className="mt-3.5 inline-block text-[9px] font-bold text-google-blue px-2.5 py-0.5 rounded-full bg-google-blue/5 border border-google-blue/10">Placeholder UI</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
