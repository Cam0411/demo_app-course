import React, { useState, useEffect } from 'react';
import { Bell, Mail, Send, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { dataService } from '../services/dataService';
import { SessionWithDetails } from '../types';
import { format } from 'date-fns';

const Notifications: React.FC = () => {
  const [sessions, setSessions] = useState<SessionWithDetails[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [sentCount, setSentCount] = useState(0);

  useEffect(() => {
    // We'll just use the sessions to simulate notification targets
    const unsubscribe = dataService.subscribe<any>('sessions', (data) => {
      setSessions(data);
    });
    return () => unsubscribe();
  }, []);

  const handleSendReminders = () => {
    setIsSending(true);
    // Simulate sending notifications
    setTimeout(() => {
      setIsSending(false);
      setSentCount(sessions.length);
      setTimeout(() => setSentCount(0), 5000);
    }, 2000);
  };

  const activities = [
    { id: 1, type: 'info', message: 'New session "Advanced React" scheduled for tomorrow', time: '2 hours ago' },
    { id: 2, type: 'success', message: 'Attendance recorded for "Cloud Infrastructure"', time: '5 hours ago' },
    { id: 3, type: 'warning', message: 'Room "Innovation Lab" is reaching capacity', time: '1 day ago' },
    { id: 4, type: 'info', message: 'Learner "John Doe" registered for 3 sessions', time: '2 days ago' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications & Activities</h1>
          <p className="text-gray-500">Stay updated with recent changes and send reminders</p>
        </div>
        <button 
          onClick={handleSendReminders}
          disabled={isSending}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
        >
          {isSending ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
          <span>Send Session Reminders</span>
        </button>
      </div>

      {sentCount > 0 && (
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3 text-emerald-700 animate-in fade-in slide-in-from-top-4">
          <CheckCircle className="w-5 h-5" />
          <p className="font-bold">Successfully sent reminders to {sentCount} active sessions!</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {activities.map(activity => (
                <div key={activity.id} className="p-6 flex gap-4 hover:bg-gray-50 transition-colors">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    activity.type === 'success' ? 'bg-emerald-50 text-emerald-600' :
                    activity.type === 'warning' ? 'bg-amber-50 text-amber-600' :
                    'bg-indigo-50 text-indigo-600'
                  }`}>
                    {activity.type === 'success' ? <CheckCircle className="w-5 h-5" /> :
                     activity.type === 'warning' ? <AlertCircle className="w-5 h-5" /> :
                     <Bell className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900 font-medium">{activity.message}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Notification Settings</h2>
            <div className="space-y-4">
              {[
                'Email reminders for learners',
                'Daily schedule for trainers',
                'Room capacity alerts',
                'New registration alerts'
              ].map((setting, i) => (
                <label key={i} className="flex items-center justify-between cursor-pointer group">
                  <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{setting}</span>
                  <div className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked={i < 3} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-3xl shadow-lg shadow-indigo-100 text-white">
            <Mail className="w-8 h-8 mb-4 opacity-50" />
            <h3 className="text-lg font-bold mb-2">Bulk Messaging</h3>
            <p className="text-indigo-100 text-sm mb-4">Need to contact all learners at once? Use our bulk messaging tool to send updates across all active sessions.</p>
            <button className="w-full py-2.5 bg-white text-indigo-600 rounded-xl font-bold hover:bg-indigo-50 transition-all">
              Open Messenger
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
