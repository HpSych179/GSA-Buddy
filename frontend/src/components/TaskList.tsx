import { useState } from 'react';
import { Task } from '@/lib/api';
import { Calendar, AlertCircle, CheckSquare, Square, Play, Sparkles } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  onUpdateTasks: (updatedTasks: Task[]) => void;
  onSelectTaskForAgent: (taskId: string) => void;
}

export default function TaskList({ tasks, onUpdateTasks, onSelectTaskForAgent }: TaskListProps) {
  
  const handleToggleDeliverable = (taskId: string, deliverableIndex: number) => {
    const updated = tasks.map(task => {
      if (task.id === taskId) {
        // We'll store checked deliverables inside task.id-checked state in local state, 
        // or for simplicity, let's add a temporary checks list on the task itself.
        // We'll manage checked states in a safe, robust way.
        const checkedKey = `checked_${task.id}`;
        let checkedList: number[] = JSON.parse(localStorage.getItem(checkedKey) || '[]');
        
        if (checkedList.includes(deliverableIndex)) {
          checkedList = checkedList.filter(i => i !== deliverableIndex);
        } else {
          checkedList.push(deliverableIndex);
        }
        
        localStorage.setItem(checkedKey, JSON.stringify(checkedList));
        
        // Calculate progress percentage
        const progress = Math.round((checkedList.length / task.deliverables.length) * 100);
        const status = (progress === 100 ? 'Completed' : progress > 0 ? 'In Progress' : 'Not Started') as "Not Started" | "In Progress" | "Completed";
        
        return {
          ...task,
          progress,
          status
        };
      }
      return task;
    });
    
    onUpdateTasks(updated);
  };

  const isDeliverableChecked = (taskId: string, index: number): boolean => {
    if (typeof window === 'undefined') return false;
    const checkedList = JSON.parse(localStorage.getItem(`checked_${taskId}`) || '[]');
    return checkedList.includes(index);
  };

  const getPriorityColor = (prio: string) => {
    switch (prio) {
      case 'High': return 'bg-google-red/10 text-google-red border-google-red/20';
      case 'Medium': return 'bg-google-yellow/10 text-google-yellow border-google-yellow/20';
      case 'Low': return 'bg-google-blue/10 text-google-blue border-google-blue/20';
      default: return 'bg-muted/10 text-muted';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-google-green/10 text-google-green';
      case 'In Progress': return 'bg-google-blue/10 text-google-blue animate-pulse';
      default: return 'bg-muted/10 text-muted';
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 border border-border rounded-3xl bg-card text-card-foreground text-center">
        <AlertCircle className="w-10 h-10 text-muted mb-4" />
        <h3 className="text-base font-bold font-sans">No tasks available</h3>
        <p className="text-xs text-muted max-w-xs mt-1">Please upload a monthly task guide guide first to generate ambassador tasks.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold font-sans flex items-center gap-2">
          <span>Active Monthly Tasks</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-google-blue/10 text-google-blue font-semibold">
            {tasks.length} Total
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {tasks.map((task) => (
          <div 
            key={task.id} 
            className="border border-border rounded-3xl bg-card text-card-foreground p-6 shadow-sm hover:shadow-md transition-all duration-200"
          >
            {/* Card Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/60">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold ${getPriorityColor(task.priority)}`}>
                    {task.priority} Priority
                  </span>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${getStatusColor(task.status)}`}>
                    {task.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold font-sans text-foreground mt-1">{task.title}</h3>
              </div>
              
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1.5 text-xs text-muted font-medium bg-muted/5 px-3 py-1.5 rounded-xl border border-border/40">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Due {task.deadline}</span>
                </div>
                
                <button
                  onClick={() => onSelectTaskForAgent(task.id)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-semibold shadow-sm transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Agents</span>
                </button>
              </div>
            </div>

            {/* Card Body */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-5">
              <div className="md:col-span-7 space-y-4">
                <p className="text-xs text-muted leading-relaxed">{task.description}</p>
                
                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted font-medium">Deliverables Progress</span>
                    <span className="font-bold text-foreground">{task.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-muted/15 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-google-green transition-all duration-300"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Deliverables Checklist */}
              <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-border/60 pt-4 md:pt-0 md:pl-6 space-y-3">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider font-sans">Required Deliverables</h4>
                <div className="space-y-2">
                  {task.deliverables.map((deliv, index) => {
                    const isChecked = isDeliverableChecked(task.id, index);
                    return (
                      <button
                        key={index}
                        onClick={() => handleToggleDeliverable(task.id, index)}
                        className="w-full flex items-start gap-2.5 text-left text-xs text-muted hover:text-foreground hover:bg-muted/5 p-1 rounded-lg transition cursor-pointer"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-google-green shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                        )}
                        <span className={isChecked ? 'line-through text-muted/60' : ''}>{deliv}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
