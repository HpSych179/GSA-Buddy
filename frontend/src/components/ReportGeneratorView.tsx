import { useState } from 'react';
import { Task, runAgentStream } from '@/lib/api';
import { 
  FileText, 
  Download, 
  FileCode, 
  Globe, 
  Play, 
  AlertCircle, 
  Sparkles,
  ExternalLink,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';

interface ReportGeneratorViewProps {
  tasks: Task[];
  sessionId: string;
  userId: string;
}

export default function ReportGeneratorView({ tasks, sessionId, userId }: ReportGeneratorViewProps) {
  const [selectedTasks, setSelectedTasks] = useState<string[]>(tasks.map(t => t.id));
  const [status, setStatus] = useState<'idle' | 'running' | 'completed' | 'failed'>('idle');
  const [logs, setLogs] = useState<string[]>([]);
  const [reportMarkdown, setReportMarkdown] = useState<string>('');

  const toggleTaskSelection = (taskId: string) => {
    if (selectedTasks.includes(taskId)) {
      setSelectedTasks(prev => prev.filter(id => id !== taskId));
    } else {
      setSelectedTasks(prev => [...prev, taskId]);
    }
  };

  const handleGenerateReport = async () => {
    if (selectedTasks.length === 0) {
      alert("Please select at least one task to generate a report.");
      return;
    }
    
    setStatus('running');
    setLogs(['Gathering workspace execution states...', 'Parsing plan results and metrics...']);
    setReportMarkdown('');

    try {
      await runAgentStream(
        'ReportGenerator',
        sessionId,
        userId,
        undefined,
        { selectedTaskIds: selectedTasks },
        (event) => {
          if (event.type === 'log') {
            setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${event.content}`]);
          } else if (event.type === 'status') {
            setStatus(event.status);
          } else if (event.type === 'result') {
            setStatus('completed');
            setReportMarkdown(event.output.markdown);
          }
        }
      );
    } catch (err: any) {
      console.error(err);
      setStatus('failed');
      setLogs(prev => [...prev, `[ERROR] Report generation failed: ${err.message || err}`]);
    }
  };

  const triggerDownload = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportMarkdown = () => {
    triggerDownload('gsa_monthly_report.md', reportMarkdown, 'text/markdown');
  };

  const exportHtml = () => {
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <title>GSA Monthly Activity Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; max-width: 800px; margin: 40px auto; padding: 0 20px; color: #333; }
    h1 { color: #4285F4; border-bottom: 1px solid #eee; padding-bottom: 10px; }
    h2 { color: #EA4335; margin-top: 30px; }
    h3 { color: #34A853; }
    pre { background: #f4f4f4; padding: 15px; border-radius: 8px; overflow-x: auto; }
    code { font-family: monospace; }
  </style>
</head>
<body>
  ${reportMarkdown
    .replace(/^# (.*)$/gm, '<h1>$1</h1>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/^### (.*)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^- (.*)$/gm, '<li>$1</li>')
    .replace(/\n\n/g, '<p></p>')}
</body>
</html>
    `;
    triggerDownload('gsa_monthly_report.html', htmlContent, 'text/html');
  };

  const exportPdfPlaceholder = () => {
    // Standard approach is to call window.print() or open printing view
    if (typeof window !== 'undefined') {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Print Monthly Report</title>
              <style>
                body { font-family: sans-serif; line-height: 1.6; max-width: 800px; margin: 40px; }
                h1 { color: #1a73e8; border-bottom: 2px solid #1a73e8; }
                h2 { color: #ea4335; }
                h3 { color: #34a853; }
              </style>
            </head>
            <body>
              <div>${reportMarkdown.replace(/\n/g, '<br/>')}</div>
              <script>
                window.onload = function() { window.print(); window.close(); }
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    }
  };

  const triggerGoogleDocsExport = () => {
    alert("Production Integration Placeholder:\n\nConnecting to Google Drive OAuth flow...\nAuthorizing Google Student Ambassadors App...\nExporting report directly to Google Docs folder.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans">Report Generator</h2>
          <p className="text-xs text-muted">Compile, format, and export your monthly activity reports to multiple formats.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Select Activities */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-border rounded-3xl bg-card text-card-foreground p-6 shadow-sm space-y-5">
            <h3 className="text-sm font-bold font-sans text-foreground">Select Activities to Include</h3>
            
            <div className="space-y-3">
              {tasks.map(task => (
                <button
                  key={task.id}
                  onClick={() => toggleTaskSelection(task.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-start gap-3 transition cursor-pointer ${
                    selectedTasks.includes(task.id)
                      ? 'border-google-blue bg-google-blue/5'
                      : 'border-border/60 hover:bg-muted/5'
                  }`}
                >
                  <div className={`w-4 h-4 rounded mt-0.5 border flex items-center justify-center shrink-0 ${
                    selectedTasks.includes(task.id) ? 'bg-google-blue border-google-blue text-white' : 'border-muted'
                  }`}>
                    {selectedTasks.includes(task.id) && <span className="text-[10px] font-bold">✓</span>}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-foreground">{task.title}</p>
                    <p className="text-[10px] text-muted">Status: {task.status} ({task.progress}%)</p>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={handleGenerateReport}
              disabled={status === 'running'}
              className="w-full flex items-center justify-center gap-2 bg-google-blue hover:bg-google-blue-hover disabled:bg-google-blue/40 text-white font-bold py-3 px-4 rounded-xl shadow-md transition cursor-pointer text-xs"
            >
              {status === 'running' ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Report Agent Compiling...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Run Report Agent</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Report Output */}
        <div className="lg:col-span-7 space-y-6">
          {status === 'idle' && !reportMarkdown && (
            <div className="border border-border border-dashed rounded-3xl p-12 text-center bg-card/50 flex flex-col items-center justify-center h-full min-h-[350px]">
              <FileText className="w-10 h-10 text-muted mb-4" />
              <h4 className="text-sm font-bold font-sans">No Report Compiled</h4>
              <p className="text-xs text-muted max-w-xs mt-1">Select activities and trigger the Report Generator Agent to assemble your monthly report.</p>
            </div>
          )}

          {status === 'running' && (
            <div className="border border-border rounded-3xl bg-slate-950 dark:bg-slate-900 border-slate-800 text-slate-200 p-5 font-mono text-[10px] h-full min-h-[350px] flex flex-col justify-between overflow-hidden">
              <div className="space-y-1.5 overflow-y-auto">
                <div className="text-google-blue font-bold">REPORT WRITER CONSOLE ACTIVE...</div>
                {logs.map((log, idx) => (
                  <div key={idx} className="whitespace-pre-wrap leading-relaxed">{log}</div>
                ))}
              </div>
              <div className="flex items-center gap-2 text-google-blue animate-pulse mt-4">
                <span>▋</span>
                <span className="text-[9px]">Formatting documents to Markdown syntax...</span>
              </div>
            </div>
          )}

          {reportMarkdown && (
            <div className="border border-border rounded-3xl bg-card text-card-foreground p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/60">
                <h3 className="text-sm font-bold font-sans text-foreground">Generated Report</h3>
                
                {/* Export Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={exportMarkdown}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted/10 text-muted hover:text-foreground text-[10px] font-bold transition cursor-pointer"
                  >
                    <FileCode className="w-3.5 h-3.5" />
                    <span>Markdown</span>
                  </button>
                  <button
                    onClick={exportHtml}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted/10 text-muted hover:text-foreground text-[10px] font-bold transition cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>HTML</span>
                  </button>
                  <button
                    onClick={exportPdfPlaceholder}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted/10 text-muted hover:text-foreground text-[10px] font-bold transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    onClick={triggerGoogleDocsExport}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-google-blue/10 border border-google-blue/20 text-google-blue text-[10px] font-bold hover:bg-google-blue/15 transition cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Export Docs</span>
                  </button>
                </div>
              </div>

              {/* Markdown Editor Render */}
              <textarea
                value={reportMarkdown}
                onChange={(e) => setReportMarkdown(e.target.value)}
                className="w-full h-80 bg-background border border-border rounded-2xl p-4 font-mono text-[10.5px] leading-relaxed focus:outline-none focus:border-google-blue scrollbar-thin text-foreground"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
