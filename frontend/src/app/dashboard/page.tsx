'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateSubscription, GSAUser, isMockMode } from '@/lib/firebase';
import Sidebar from '@/components/Sidebar';
import DashboardHeader from '@/components/DashboardHeader';
import FileUpload from '@/components/FileUpload';
import TaskList from '@/components/TaskList';
import TimelineView from '@/components/TimelineView';
import AgentWorkspace from '@/components/AgentWorkspace';
import RagChat from '@/components/RagChat';
import SubmissionValidatorView from '@/components/SubmissionValidatorView';
import ReportGeneratorView from '@/components/ReportGeneratorView';
import { Task } from '@/lib/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<GSAUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('July 2026');
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);

  // Auth Guard
  useEffect(() => {
    const unsubscribe = onAuthStateSubscription((currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (!currentUser && !loading) {
        router.push('/');
      }
    });
    return () => unsubscribe();
  }, [router, loading]);

  // Load tasks from localStorage if they exist for current month/session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTasks = localStorage.getItem(`gsa_buddy_db_tasks_${selectedMonth}`);
      if (savedTasks) {
        try {
          const parsed = JSON.parse(savedTasks);
          setTasks(parsed);
          if (parsed.length > 0) {
            setSelectedTaskId(parsed[0].id);
          }
        } catch (e) {
          console.error("Failed to load saved tasks", e);
        }
      }
    }
  }, [selectedMonth]);

  // Handle dark mode class toggling
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const handleUploadSuccess = (extractedTasks: Task[]) => {
    setTasks(extractedTasks);
    if (extractedTasks.length > 0) {
      setSelectedTaskId(extractedTasks[0].id);
    }
    // Save to localStorage DB
    localStorage.setItem(`gsa_buddy_db_tasks_${selectedMonth}`, JSON.stringify(extractedTasks));
    setActiveTab('tasks');
  };

  const handleUpdateTasks = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
    localStorage.setItem(`gsa_buddy_db_tasks_${selectedMonth}`, JSON.stringify(updatedTasks));
  };

  const handleSelectTaskForAgent = (taskId: string) => {
    setSelectedTaskId(taskId);
    setActiveTab('workspace');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-google-blue border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-muted font-medium">Entering GSA Workspace...</p>
      </div>
    );
  }

  // Render correct sub-view
  const renderTabContent = () => {
    switch (activeTab) {
      case 'tasks':
        return (
          <TaskList 
            tasks={tasks} 
            onUpdateTasks={handleUpdateTasks} 
            onSelectTaskForAgent={handleSelectTaskForAgent} 
          />
        );
      case 'timeline':
        return <TimelineView tasks={tasks} />;
      case 'workspace':
        return (
          <AgentWorkspace
            tasks={tasks}
            selectedTaskId={selectedTaskId}
            setSelectedTaskId={setSelectedTaskId}
            sessionId={selectedMonth}
            userId={user?.uid || 'guest'}
          />
        );
      case 'chat':
        return <RagChat sessionId={selectedMonth} />;
      case 'submissions':
        return (
          <SubmissionValidatorView
            tasks={tasks}
            selectedTaskId={selectedTaskId}
            setSelectedTaskId={setSelectedTaskId}
            sessionId={selectedMonth}
            userId={user?.uid || 'guest'}
            onUpdateTasks={handleUpdateTasks}
          />
        );
      case 'report':
        return (
          <ReportGeneratorView
            tasks={tasks}
            sessionId={selectedMonth}
            userId={user?.uid || 'guest'}
          />
        );
      default:
        return <TaskList tasks={tasks} onUpdateTasks={handleUpdateTasks} onSelectTaskForAgent={handleSelectTaskForAgent} />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex text-foreground">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Panel */}
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader 
          onSearchChange={setSearchQuery} 
          searchQuery={searchQuery} 
        />
        
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <AnimatePresence mode="wait">
            {tasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
              >
                <FileUpload
                  sessionId={selectedMonth}
                  userId={user?.uid || 'guest'}
                  onUploadSuccess={handleUploadSuccess}
                />
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="max-w-6xl mx-auto"
              >
                {renderTabContent()}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
