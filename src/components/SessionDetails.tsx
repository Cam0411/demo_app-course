import React, { useState, useEffect } from 'react';
import { 
  X, 
  Users, 
  Clock, 
  MapPin, 
  BookOpen, 
  User, 
  Plus, 
  Mail, 
  Trash2, 
  AlertCircle,
  CheckCircle2,
  Search,
  ChevronDown,
  ChevronUp,
  MoreVertical
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { 
  SessionWithDetails, 
  Attendance, 
  Learner, 
  AttendanceStatus,
  User as AppUser
} from '../types';
import { sessionService } from '../services/sessionService';
import { dataService } from '../services/dataService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SessionDetailsProps {
  session: SessionWithDetails;
  onClose: () => void;
  onUpdate: () => void;
}

const ATTENDANCE_STATUSES: { value: AttendanceStatus; label: string; color: string }[] = [
  { value: 'present', label: 'Present', color: 'bg-green-100 text-green-700' },
  { value: 'absent', label: 'Absent', color: 'bg-red-100 text-red-700' },
  { value: 'late', label: 'Late', color: 'bg-orange-100 text-orange-700' },
  { value: 'early-departure', label: 'Early Departure', color: 'bg-blue-100 text-blue-700' },
  { value: 'no-show', label: 'No Show', color: 'bg-gray-100 text-gray-700' },
  { value: 'leave', label: 'Leave', color: 'bg-purple-100 text-purple-700' },
  { value: 'unplanned-absence', label: 'Unplanned Absence', color: 'bg-pink-100 text-pink-700' },
  { value: 'sick-child', label: 'Sick Child', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'external-training', label: 'External Training', color: 'bg-cyan-100 text-cyan-700' },
];

const SessionDetails: React.FC<SessionDetailsProps> = ({ session, onClose, onUpdate }) => {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [learners, setLearners] = useState<Learner[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Learner[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'learners' | 'attendance'>('details');

  useEffect(() => {
    const unsubscribe = sessionService.subscribeToAttendance(session.id, (data) => {
      setAttendance(data);
    });
    return () => unsubscribe();
  }, [session.id]);

  useEffect(() => {
    const fetchLearners = async () => {
      const allLearners = await dataService.list<Learner>('learners');
      setLearners(allLearners);
    };
    fetchLearners();
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    const filtered = learners.filter(l => 
      l.firstName.toLowerCase().includes(query.toLowerCase()) ||
      l.surname.toLowerCase().includes(query.toLowerCase()) ||
      l.email.toLowerCase().includes(query.toLowerCase()) ||
      l.corpId.toLowerCase().includes(query.toLowerCase()) ||
      l.cqpmId.toLowerCase().includes(query.toLowerCase())
    );
    setSearchResults(filtered);
  };

  const addLearner = async (learner: Learner) => {
    if (attendance.some(a => a.learnerId === learner.id)) return;
    if (session.currentLearnersCount >= session.maxCapacity) {
      alert('Session is full');
      return;
    }
    await sessionService.addLearnerToSession(session.id, learner);
    setSearchQuery('');
    setSearchResults([]);
    onUpdate();
  };

  const updateStatus = async (attendanceId: string, status: AttendanceStatus) => {
    await sessionService.updateAttendance(session.id, attendanceId, status);
  };

  const sendNotifications = () => {
    alert(`Sending email notifications to ${attendance.length} registered learners...`);
  };

  const getLearnerById = (id: string) => learners.find(l => l.id === id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-2xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{session.course?.name}</h2>
              <p className="text-indigo-100 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {format(parseISO(session.startTime), 'EEEE, MMMM d, yyyy · HH:mm')} - {format(parseISO(session.endTime), 'HH:mm')}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-bottom border-gray-100 bg-gray-50/50 px-6">
          {(['details', 'learners', 'attendance'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-6 py-4 text-sm font-semibold capitalize transition-all border-b-2",
                activeTab === tab 
                  ? "border-indigo-600 text-indigo-600" 
                  : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {activeTab === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Session Info</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-gray-700">
                      <User className="w-5 h-5 text-gray-400" />
                      <span className="font-medium">Trainer: {session.trainer?.name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-700">
                      <MapPin className="w-5 h-5 text-gray-400" />
                      <span className="font-medium">Room: {session.room?.name} (Max: {session.room?.capacity})</span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-700">
                      <Users className="w-5 h-5 text-gray-400" />
                      <span className="font-medium">Capacity: {session.currentLearnersCount} / {session.maxCapacity}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Equipment</h3>
                  <div className="flex flex-wrap gap-2">
                    {session.equipment?.map(eq => (
                      <span key={eq.id} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">
                        {eq.name}
                      </span>
                    ))}
                    {(!session.equipment || session.equipment.length === 0) && (
                      <span className="text-sm text-gray-400 italic">No equipment assigned</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
                  <h3 className="text-indigo-900 font-bold mb-2">Capacity Management</h3>
                  <p className="text-indigo-700 text-sm mb-4">
                    Current enrollment is at {Math.round((session.currentLearnersCount / session.maxCapacity) * 100)}% capacity.
                  </p>
                  <div className="w-full bg-indigo-200 rounded-full h-2 mb-6">
                    <div 
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${(session.currentLearnersCount / session.maxCapacity) * 100}%` }}
                    />
                  </div>
                  <button 
                    onClick={sendNotifications}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                  >
                    <Mail className="w-5 h-5" />
                    Send Notifications
                  </button>
                </div>
                
                {session.status === 'active' && (
                  <button 
                    onClick={() => {
                      if (confirm('Are you sure you want to cancel this session?')) {
                        sessionService.cancelSession(session.id);
                        onUpdate();
                      }
                    }}
                    className="w-full py-3 border-2 border-red-100 text-red-600 rounded-xl font-bold hover:bg-red-50 transition-all"
                  >
                    Cancel Session
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'learners' && (
            <div className="space-y-6">
              <div className="relative">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Search className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search by ID, Email, Name..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
                
                {searchResults.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                    {searchResults.map(l => (
                      <button
                        key={l.id}
                        onClick={() => addLearner(l)}
                        disabled={attendance.some(a => a.learnerId === l.id)}
                        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0 disabled:opacity-50"
                      >
                        <div className="text-left">
                          <p className="font-bold text-gray-900">{l.firstName} {l.surname}</p>
                          <p className="text-xs text-gray-500">{l.email} · {l.corpId}</p>
                        </div>
                        {attendance.some(a => a.learnerId === l.id) ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : (
                          <Plus className="w-5 h-5 text-indigo-600" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Registered Learners ({attendance.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {attendance.map(a => {
                    const learner = getLearnerById(a.learnerId);
                    if (!learner) return null;
                    return (
                      <div key={a.id} className="p-4 bg-white border border-gray-100 rounded-2xl flex items-center justify-between group hover:border-indigo-100 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold">
                            {learner.firstName[0]}{learner.surname[0]}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{learner.firstName} {learner.surname}</p>
                            <p className="text-xs text-gray-500">{learner.corpId}</p>
                          </div>
                        </div>
                        <button className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-600 transition-all">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    );
                  })}
                  {attendance.length === 0 && (
                    <div className="col-span-2 py-12 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                      <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 font-medium">No learners registered yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <div className="overflow-hidden border border-gray-100 rounded-2xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50">
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Learner</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Lateness (min)</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Early Dep. (min)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {attendance.map(a => {
                      const learner = getLearnerById(a.learnerId);
                      if (!learner) return null;
                      return (
                        <tr key={a.id} className="hover:bg-gray-50/30 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-gray-900">{learner.firstName} {learner.surname}</p>
                            <p className="text-xs text-gray-500">{learner.corpId}</p>
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={a.status}
                              onChange={(e) => updateStatus(a.id, e.target.value as AttendanceStatus)}
                              className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-bold border-none focus:ring-2 focus:ring-indigo-500 outline-none",
                                ATTENDANCE_STATUSES.find(s => s.value === a.status)?.color
                              )}
                            >
                              {ATTENDANCE_STATUSES.map(s => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <input
                              type="number"
                              value={a.latenessMinutes || 0}
                              onChange={(e) => sessionService.updateAttendance(session.id, a.id, a.status, parseInt(e.target.value) || 0, a.earlyDepartureMinutes)}
                              className="w-20 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <input
                              type="number"
                              value={a.earlyDepartureMinutes || 0}
                              onChange={(e) => sessionService.updateAttendance(session.id, a.id, a.status, a.latenessMinutes, parseInt(e.target.value) || 0)}
                              className="w-20 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SessionDetails;
