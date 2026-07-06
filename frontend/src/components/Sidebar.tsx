import { GSAUser, signOutUser } from '@/lib/firebase';
import { 
  ClipboardList, 
  Calendar, 
  Terminal, 
  MessageSquare, 
  FileCheck, 
  FileBarChart, 
  LogOut, 
  ChevronDown, 
  Moon, 
  Sun,
  Laptop
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: GSAUser | null;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  user,
  selectedMonth,
  setSelectedMonth,
  darkMode,
  setDarkMode
}: SidebarProps) {
  
  const navItems = [
    { id: 'tasks', label: 'Monthly Tasks', icon: ClipboardList },
    { id: 'timeline', label: 'Timeline & Roadmap', icon: Calendar },
    { id: 'workspace', label: 'AI Agent Workspace', icon: Terminal },
    { id: 'chat', label: 'RAG Guide Chat', icon: MessageSquare },
    { id: 'submissions', label: 'Submission Validator', icon: FileCheck },
    { id: 'report', label: 'Report Generator', icon: FileBarChart },
  ];

  const months = ['July 2026', 'June 2026', 'May 2026'];

  return (
    <aside className="w-64 border-r border-border bg-card text-card-foreground flex flex-col justify-between shrink-0 h-screen sticky top-0">
      <div className="flex flex-col gap-6 p-5">
        {/* Brand Logo */}
        <button 
          onClick={() => setActiveTab('tasks')}
          className="flex items-center gap-3 hover:opacity-80 transition cursor-pointer text-left focus:outline-none"
        >
          <div className="flex gap-1 items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-google-blue" />
            <span className="w-2.5 h-2.5 rounded-full bg-google-red" />
            <span className="w-2.5 h-2.5 rounded-full bg-google-yellow" />
            <span className="w-2.5 h-2.5 rounded-full bg-google-green" />
          </div>
          <span className="font-semibold tracking-tight text-sm">
            GSA <span className="text-google-blue">Buddy</span>
          </span>
        </button>

        {/* Month Switcher Selector */}
        <div className="relative group">
          <label className="text-[10px] uppercase font-bold tracking-wider text-muted mb-1 block">Active Period</label>
          <div className="flex items-center justify-between px-3 py-2 border border-border rounded-xl bg-background/50 hover:bg-background/80 transition cursor-pointer text-xs font-semibold">
            <span>{selectedMonth}</span>
            <ChevronDown className="w-3.5 h-3.5 text-muted" />
          </div>
          {/* Dropdown Menu */}
          <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition duration-150 z-20 overflow-hidden">
            {months.map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMonth(m)}
                className={`w-full text-left px-3 py-2 text-xs hover:bg-muted/10 transition ${selectedMonth === m ? 'font-bold text-google-blue bg-google-blue/5' : ''}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex flex-col gap-1.5 mt-2">
          <span className="text-[10px] uppercase font-bold tracking-wider text-muted mb-1 block">Modules</span>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-xs font-medium transition cursor-pointer text-left ${
                  isActive 
                    ? 'bg-google-blue/10 text-google-blue border border-google-blue/10' 
                    : 'text-muted hover:text-foreground hover:bg-muted/10 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-google-blue' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User profile & Settings */}
      <div className="p-4 border-t border-border flex flex-col gap-3">
        {/* Dark Mode Switcher */}
        <div className="flex items-center justify-between p-1 bg-muted/10 rounded-xl border border-border">
          <button
            onClick={() => setDarkMode(false)}
            className={`flex-1 py-1.5 flex justify-center rounded-lg text-xs font-medium cursor-pointer transition ${!darkMode ? 'bg-card shadow-sm text-foreground' : 'text-muted'}`}
          >
            <Sun className="w-3.5 h-3.5 mr-1" />
            Light
          </button>
          <button
            onClick={() => setDarkMode(true)}
            className={`flex-1 py-1.5 flex justify-center rounded-lg text-xs font-medium cursor-pointer transition ${darkMode ? 'bg-background shadow-sm text-foreground' : 'text-muted'}`}
          >
            <Moon className="w-3.5 h-3.5 mr-1" />
            Dark
          </button>
        </div>

        {/* Profile Card */}
        {user && (
          <div className="flex items-center justify-between gap-3 p-1.5 bg-muted/5 border border-border/40 rounded-2xl">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <img
                src={user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                alt={user.displayName || 'GSA'}
                className="w-8 h-8 rounded-full shrink-0 border border-border"
              />
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-foreground truncate">{user.displayName}</p>
                <p className="text-[10px] text-muted truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={signOutUser}
              className="p-1.5 hover:bg-google-red/10 text-muted hover:text-google-red rounded-xl transition cursor-pointer shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
