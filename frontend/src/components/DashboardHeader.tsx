import { useState } from 'react';
import { Search, Bell, Sparkles, ShieldCheck, AlertCircle } from 'lucide-react';
import { isMockMode } from '@/lib/firebase';

interface DashboardHeaderProps {
  onSearchChange: (query: string) => void;
  searchQuery: string;
}

export default function DashboardHeader({ onSearchChange, searchQuery }: DashboardHeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    {
      id: 1,
      type: 'warning',
      text: "Missing audience photo proof for 'Host Gemini Workshop'.",
      time: "2 hours ago"
    },
    {
      id: 2,
      type: 'info',
      text: "GSA Guide uploaded. Task Intelligence Agent extracted 3 core tasks.",
      time: "4 hours ago"
    },
    {
      id: 3,
      type: 'alert',
      text: "Upcoming Deadline: 'Publish Social Media Campaign' is due in 9 days.",
      time: "1 day ago"
    }
  ];

  return (
    <header className="h-16 border-b border-border bg-card text-card-foreground flex items-center justify-between px-6 sticky top-0 z-40">
      {/* Global AI Search */}
      <div className="relative w-80">
        <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Global AI search & workspace chat..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-4 py-1.5 border border-border rounded-full text-xs bg-background focus:outline-none focus:border-google-blue focus:ring-1 focus:ring-google-blue/15 transition-all"
        />
      </div>

      <div className="flex items-center gap-4">
        {/* Mock Server Indicator */}
        {isMockMode ? (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-google-blue/10 border border-google-blue/20 text-google-blue text-[10px] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Local Mock Storage</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-google-green/10 border border-google-green/20 text-google-green text-[10px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Connected to Firebase & Gemini</span>
          </div>
        )}

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 hover:bg-muted/10 rounded-xl transition cursor-pointer relative"
          >
            <Bell className="w-4.5 h-4.5 text-muted hover:text-foreground" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-google-red rounded-full ring-2 ring-card" />
          </button>

          {showNotifications && (
            <>
              {/* Overlay to close popover */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowNotifications(false)}
              />
              
              <div className="absolute right-0 mt-2.5 w-80 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-muted/5 flex justify-between items-center">
                  <span className="text-xs font-bold font-sans">Workspace Alerts</span>
                  <button className="text-[10px] text-google-blue font-semibold hover:underline cursor-pointer">Mark all read</button>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-border/60">
                  {notifications.map((notif) => (
                    <div key={notif.id} className="p-3.5 hover:bg-muted/5 transition flex items-start gap-3">
                      {notif.type === 'warning' ? (
                        <AlertCircle className="w-4 h-4 text-google-red mt-0.5 shrink-0" />
                      ) : notif.type === 'alert' ? (
                        <AlertCircle className="w-4 h-4 text-google-yellow mt-0.5 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-google-blue mt-0.5 shrink-0" />
                      )}
                      <div className="space-y-0.5">
                        <p className="text-xs text-foreground leading-normal">{notif.text}</p>
                        <p className="text-[9px] text-muted">{notif.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
