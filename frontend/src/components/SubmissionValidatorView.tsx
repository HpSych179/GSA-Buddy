import { useState } from 'react';
import { Task, runAgentStream } from '@/lib/api';
import { 
  FileCheck, 
  Upload, 
  Link as LinkIcon, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Sparkles,
  RefreshCw,
  FileText
} from 'lucide-react';

interface SubmissionValidatorViewProps {
  tasks: Task[];
  selectedTaskId: string;
  setSelectedTaskId: (id: string) => void;
  sessionId: string;
  userId: string;
  onUpdateTasks: (updatedTasks: Task[]) => void;
}

interface ValidationResult {
  checklist: { id: string; label: string; checked: boolean; details: string }[];
  progress: number;
  isPassed: boolean;
}

export default function SubmissionValidatorView({
  tasks,
  selectedTaskId,
  setSelectedTaskId,
  sessionId,
  userId,
  onUpdateTasks
}: SubmissionValidatorViewProps) {
  
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
  const [attendanceSheet, setAttendanceSheet] = useState<File | null>(null);
  const [socialLink, setSocialLink] = useState('');
  
  const [status, setStatus] = useState<'idle' | 'running' | 'completed' | 'failed'>('idle');
  const [logs, setLogs] = useState<string[]>([]);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setUploadedPhotos(prev => [...prev, ...filesArray]);
    }
  };

  const handleSheetUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttendanceSheet(e.target.files[0]);
    }
  };

  const handleValidate = async () => {
    if (status === 'running') return;
    
    setStatus('running');
    setLogs(['Initializing Submission Validator Agent...', 'Loading uploaded assets...']);
    setValidationResult(null);

    // Prepare inputs
    const photoCount = uploadedPhotos.length;
    const hasSheet = !!attendanceSheet;
    const hasSocialLink = !!socialLink.trim();

    try {
      await runAgentStream(
        'SubmissionValidator',
        sessionId,
        userId,
        selectedTaskId,
        {
          photoCount,
          hasSheet,
          hasSocialLink,
          socialLink
        },
        (event) => {
          if (event.type === 'log') {
            setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${event.content}`]);
          } else if (event.type === 'status') {
            setStatus(event.status);
          } else if (event.type === 'result') {
            const result = event.output as ValidationResult;
            setStatus('completed');
            setValidationResult(result);
            
            // Proactively update the task's progress in local storage & dashboard based on agent result
            const updated = tasks.map(task => {
              if (task.id === selectedTaskId) {
                // Update local storage deliverable check states
                const checkedKey = `checked_${task.id}`;
                // Set the deliverables checked based on validator checklist
                const checkedList: number[] = [];
                result.checklist.forEach((item, idx) => {
                  if (item.checked && idx < task.deliverables.length) {
                    checkedList.push(idx);
                  }
                });
                localStorage.setItem(checkedKey, JSON.stringify(checkedList));

                return {
                  ...task,
                  progress: result.progress,
                  status: result.progress === 100 ? 'Completed' : 'In Progress' as any
                };
              }
              return task;
            });
            onUpdateTasks(updated);
          }
        }
      );
    } catch (err: any) {
      console.error(err);
      setStatus('failed');
      setLogs(prev => [...prev, `[ERROR] Validation failed: ${err.message || err}`]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans">Submission Validator</h2>
          <p className="text-xs text-muted">Upload your event proof assets and let the validator agent audit them against rules before submission.</p>
        </div>

        {/* Task Selector */}
        <div className="flex items-center gap-3 bg-card border border-border px-4 py-2 rounded-2xl shadow-sm shrink-0">
          <span className="text-xs font-bold text-muted font-sans">Task to Audit:</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Proof Inputs */}
        <div className="lg:col-span-6 space-y-6">
          <div className="border border-border rounded-3xl bg-card text-card-foreground p-6 shadow-sm space-y-6">
            <h3 className="text-sm font-bold font-sans text-foreground">Upload Event Deliverables</h3>

            {/* Event Photos */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted uppercase tracking-wider block">Event Photos (Photos showing audience and speaker)</label>
              <div className="flex flex-wrap gap-3">
                {uploadedPhotos.map((file, idx) => (
                  <div key={idx} className="relative w-16 h-16 rounded-xl border border-border bg-muted/20 flex flex-col items-center justify-center p-1 overflow-hidden">
                    <FileText className="w-6 h-6 text-google-blue mb-1" />
                    <span className="text-[8px] text-muted truncate w-full text-center">{file.name}</span>
                  </div>
                ))}
                
                <label className="w-16 h-16 rounded-xl border border-dashed border-border hover:border-google-blue transition flex flex-col items-center justify-center cursor-pointer bg-background">
                  <Upload className="w-4 h-4 text-muted" />
                  <span className="text-[8px] text-muted mt-1">Add Photo</span>
                  <input type="file" multiple accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
            </div>

            {/* Attendance Spreadsheet */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted uppercase tracking-wider block">Attendee Registration Sheet (CSV/Excel)</label>
              {attendanceSheet ? (
                <div className="flex items-center justify-between p-3 border border-border rounded-xl bg-background">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <FileText className="w-4 h-4 text-google-green shrink-0" />
                    <span className="text-xs font-semibold text-foreground truncate">{attendanceSheet.name}</span>
                  </div>
                  <button 
                    onClick={() => setAttendanceSheet(null)} 
                    className="text-[10px] text-google-red font-bold hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label className="border border-dashed border-border rounded-xl p-4 text-center block hover:border-google-blue transition cursor-pointer bg-background">
                  <Upload className="w-5 h-5 mx-auto text-muted mb-1" />
                  <span className="text-xs text-muted block">Click to select registration list</span>
                  <input type="file" accept=".csv,.xlsx,.xls" onChange={handleSheetUpload} className="hidden" />
                </label>
              )}
            </div>

            {/* Social Link URL */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted uppercase tracking-wider block">Social Media Announcement URL</label>
              <div className="relative">
                <LinkIcon className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  placeholder="https://linkedin.com/posts/my-gsa-event-activity..."
                  value={socialLink}
                  onChange={(e) => setSocialLink(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-border rounded-xl text-xs bg-background focus:outline-none focus:border-google-blue"
                />
              </div>
            </div>

            {/* Run Button */}
            <button
              onClick={handleValidate}
              disabled={status === 'running'}
              className="w-full flex items-center justify-center gap-2 bg-google-blue hover:bg-google-blue-hover disabled:bg-google-blue/40 text-white font-bold py-3 px-4 rounded-xl shadow-md transition cursor-pointer text-xs"
            >
              {status === 'running' ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Validator Agent Auditing...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Run Validator Agent</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Validation Results */}
        <div className="lg:col-span-6 space-y-6">
          {status === 'idle' && !validationResult && (
            <div className="border border-border border-dashed rounded-3xl p-12 text-center bg-card/50 flex flex-col items-center justify-center h-full min-h-[300px]">
              <FileCheck className="w-10 h-10 text-muted mb-4" />
              <h4 className="text-sm font-bold font-sans">No Audit Conducted</h4>
              <p className="text-xs text-muted max-w-xs mt-1">Upload files and trigger the validator agent to audit details and generate submission status.</p>
            </div>
          )}

          {status === 'running' && (
            <div className="border border-border rounded-3xl bg-slate-950 dark:bg-slate-900 border-slate-800 text-slate-200 p-5 font-mono text-[10px] h-full min-h-[300px] flex flex-col justify-between overflow-hidden">
              <div className="space-y-1.5 overflow-y-auto">
                <div className="text-google-blue font-bold">AUDIT TERMINAL RUNNING...</div>
                {logs.map((log, idx) => (
                  <div key={idx} className="whitespace-pre-wrap leading-relaxed">{log}</div>
                ))}
              </div>
              <div className="flex items-center gap-2 text-google-blue animate-pulse mt-4">
                <span>▋</span>
                <span className="text-[9px]">Scanning uploaded logs & documents...</span>
              </div>
            </div>
          )}

          {validationResult && (
            <div className="border border-border rounded-3xl bg-card text-card-foreground p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-border/60">
                <h3 className="text-sm font-bold font-sans text-foreground">Audit Checklist</h3>
                <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide ${
                  validationResult.isPassed ? 'bg-google-green/10 text-google-green' : 'bg-google-yellow/10 text-google-yellow'
                }`}>
                  {validationResult.isPassed ? 'Ready to Submit' : 'Action Required'}
                </span>
              </div>

              {/* Progress */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted font-medium">Verified requirements:</span>
                  <span className="font-bold text-foreground">{validationResult.progress}%</span>
                </div>
                <div className="w-full h-2.5 bg-muted/15 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-google-green transition-all duration-300"
                    style={{ width: `${validationResult.progress}%` }}
                  />
                </div>
              </div>

              {/* Audit Checklist Items */}
              <div className="space-y-3">
                {validationResult.checklist.map((item) => (
                  <div 
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-muted/5 border border-border/40 flex items-start gap-3"
                  >
                    {item.checked ? (
                      <CheckCircle2 className="w-4 h-4 text-google-green shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-google-yellow shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-foreground">{item.label}</p>
                      <p className="text-[10px] text-muted leading-relaxed">{item.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
