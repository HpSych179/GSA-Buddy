import { Task } from '@/lib/api';
import { Calendar, ChevronRight, AlertCircle, Clock, Flag } from 'lucide-react';

interface TimelineViewProps {
  tasks: Task[];
}

export default function TimelineView({ tasks }: TimelineViewProps) {
  
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 border border-border rounded-3xl bg-card text-card-foreground text-center">
        <AlertCircle className="w-10 h-10 text-muted mb-4" />
        <h3 className="text-base font-bold font-sans">No tasks to schedule</h3>
        <p className="text-xs text-muted max-w-xs mt-1">Upload your monthly task guide first to see the week-by-week timeline.</p>
      </div>
    );
  }

  // Weeks breakdown
  const weeks = [
    { name: 'Week 1: Planning Phase', dates: 'July 1 - July 7', active: true },
    { name: 'Week 2: Promotion & Setup', dates: 'July 8 - July 14', active: false },
    { name: 'Week 3: Campaign & Execution', dates: 'July 15 - July 22', active: false },
    { name: 'Week 4: Report Submission', dates: 'July 23 - July 31', active: false }
  ];

  // Helper to map tasks to weeks based on deadlines
  const getWeekForDeadline = (deadlineStr: string) => {
    const day = parseInt(deadlineStr.split('-')[2]) || 15;
    if (day <= 7) return 0;
    if (day <= 14) return 1;
    if (day <= 22) return 2;
    return 3;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold font-sans">Timeline & Program Roadmap</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Weekly Stages */}
        <div className="lg:col-span-8 space-y-4">
          {weeks.map((week, wIdx) => {
            const weekTasks = tasks.filter(t => getWeekForDeadline(t.deadline) === wIdx);
            
            return (
              <div 
                key={wIdx} 
                className={`border rounded-3xl bg-card text-card-foreground p-5 shadow-sm transition-all ${
                  week.active ? 'border-google-blue ring-1 ring-google-blue/15' : 'border-border/80'
                }`}
              >
                <div className="flex justify-between items-center pb-3 border-b border-border/40">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold font-sans flex items-center gap-2">
                      {week.name}
                      {week.active && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-google-blue text-white font-semibold animate-pulse">
                          Current Phase
                        </span>
                      )}
                    </h3>
                    <p className="text-[10px] text-muted">{week.dates}</p>
                  </div>
                  <Clock className="w-4 h-4 text-muted" />
                </div>

                <div className="pt-4 space-y-3">
                  {weekTasks.length > 0 ? (
                    weekTasks.map(task => (
                      <div 
                        key={task.id} 
                        className="flex items-center justify-between p-3 rounded-2xl bg-muted/5 border border-border/40 hover:border-google-blue/30 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2.5 h-2.5 rounded-full ${
                            task.priority === 'High' ? 'bg-google-red' : task.priority === 'Medium' ? 'bg-google-yellow' : 'bg-google-blue'
                          }`} />
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold text-foreground">{task.title}</p>
                            <p className="text-[10px] text-muted">Deadline: {task.deadline}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            task.status === 'Completed' ? 'bg-google-green/10 text-google-green' : 'bg-google-blue/10 text-google-blue'
                          }`}>
                            {task.status}
                          </span>
                          <ChevronRight className="w-4.5 h-4.5 text-muted" />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted italic">No deadlines or events scheduled for this phase.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side: Key Milestones */}
        <div className="lg:col-span-4 space-y-5">
          <div className="border border-border rounded-3xl bg-card text-card-foreground p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground font-sans flex items-center gap-2">
              <Flag className="w-4 h-4 text-google-red" />
              Critical Milestones
            </h3>
            
            <div className="space-y-4 divide-y divide-border/60">
              {tasks.map(task => (
                <div key={task.id} className="pt-3.5 first:pt-0 flex items-start gap-3">
                  <div className="p-1.5 bg-google-red/10 rounded-xl mt-0.5 shrink-0">
                    <Flag className="w-3.5 h-3.5 text-google-red" />
                  </div>
                  <div className="space-y-0.5 overflow-hidden">
                    <p className="text-xs font-bold text-foreground truncate">{task.title}</p>
                    <p className="text-[10px] text-muted">Deliverables: {task.deliverables.length} files</p>
                    <p className="text-[10px] text-google-red font-semibold">Due {task.deadline}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
