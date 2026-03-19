import React, { useState, useMemo } from 'react';
import { 
  format, 
  startOfWeek, 
  endOfWeek, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  addDays, 
  subDays, 
  addMonths, 
  subMonths,
  isToday,
  startOfDay,
  endOfDay,
  parseISO,
  isWithinInterval
} from 'date-fns';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Filter, 
  Users, 
  BookOpen, 
  MapPin, 
  Wrench,
  Calendar as CalendarIcon,
  X
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Session, Course, User, Room, Equipment, SessionWithDetails } from '../types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CalendarProps {
  sessions: SessionWithDetails[];
  onSessionClick: (session: SessionWithDetails) => void;
  onAddSession: (date: Date) => void;
  filters: {
    user?: string;
    course?: string;
    room?: string;
    equipment?: string;
  };
  setFilters: (filters: any) => void;
  courses: Course[];
  trainers: User[];
  rooms: Room[];
  equipments: Equipment[];
}

const Calendar: React.FC<CalendarProps> = ({ 
  sessions, 
  onSessionClick, 
  onAddSession,
  filters,
  setFilters,
  courses,
  trainers,
  rooms,
  equipments
}) => {
  const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showFilters, setShowFilters] = useState(false);

  const days = useMemo(() => {
    let start, end;
    if (view === 'month') {
      start = startOfWeek(startOfMonth(currentDate));
      end = endOfWeek(endOfMonth(currentDate));
    } else if (view === 'week') {
      start = startOfWeek(currentDate);
      end = endOfWeek(currentDate);
    } else {
      start = startOfDay(currentDate);
      end = endOfDay(currentDate);
    }
    return eachDayOfInterval({ start, end });
  }, [currentDate, view]);

  const filteredSessions = useMemo(() => {
    return sessions.filter(s => {
      if (filters.user && s.trainerId !== filters.user) return false;
      if (filters.course && s.courseId !== filters.course) return false;
      if (filters.room && s.roomId !== filters.room) return false;
      if (filters.equipment && !s.equipmentIds.includes(filters.equipment)) return false;
      return true;
    });
  }, [sessions, filters]);

  const getSessionColor = (session: Session) => {
    if (session.status === 'cancelled') return 'bg-gray-200 text-gray-500 border-gray-300';
    const availability = (session.maxCapacity - session.currentLearnersCount) / session.maxCapacity;
    if (session.currentLearnersCount >= session.maxCapacity) return 'bg-red-100 text-red-700 border-red-200';
    if (availability < 0.5) return 'bg-orange-100 text-orange-700 border-orange-200';
    return 'bg-green-100 text-green-700 border-green-200';
  };

  const next = () => {
    if (view === 'month') setCurrentDate(addMonths(currentDate, 1));
    else if (view === 'week') setCurrentDate(addDays(currentDate, 7));
    else setCurrentDate(addDays(currentDate, 1));
  };

  const prev = () => {
    if (view === 'month') setCurrentDate(subMonths(currentDate, 1));
    else if (view === 'week') setCurrentDate(subDays(currentDate, 7));
    else setCurrentDate(subDays(currentDate, 1));
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-bottom border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center bg-white rounded-xl border border-gray-200 p-1">
            <button 
              onClick={prev}
              className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            <button 
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              Today
            </button>
            <button 
              onClick={next}
              className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-white rounded-xl border border-gray-200 p-1">
            {(['day', 'week', 'month'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "px-4 py-1.5 text-sm font-medium rounded-lg transition-all capitalize",
                  view === v ? "bg-gray-900 text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"
                )}
              >
                {v}
              </button>
            ))}
          </div>
          
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "p-2.5 rounded-xl border transition-all",
              showFilters ? "bg-gray-900 border-gray-900 text-white" : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
            )}
          >
            <Filter className="w-5 h-5" />
          </button>
          
          <button 
            onClick={() => onAddSession(new Date())}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-100"
          >
            <Plus className="w-5 h-5" />
            <span>New Session</span>
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="p-6 bg-gray-50 border-bottom border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-4 animate-in slide-in-from-top duration-200">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Trainer</label>
            <select 
              value={filters.user || ''} 
              onChange={(e) => setFilters({ ...filters, user: e.target.value || undefined })}
              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">All Trainers</option>
              {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Course</label>
            <select 
              value={filters.course || ''} 
              onChange={(e) => setFilters({ ...filters, course: e.target.value || undefined })}
              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">All Courses</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Room</label>
            <select 
              value={filters.room || ''} 
              onChange={(e) => setFilters({ ...filters, room: e.target.value || undefined })}
              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">All Rooms</option>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Equipment</label>
            <select 
              value={filters.equipment || ''} 
              onChange={(e) => setFilters({ ...filters, equipment: e.target.value || undefined })}
              className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">All Equipment</option>
              {equipments.map(eq => <option key={eq.id} value={eq.id}>{eq.name}</option>)}
            </select>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="flex-1 overflow-auto">
        <div className={cn(
          "grid h-full",
          view === 'month' ? "grid-cols-7" : view === 'week' ? "grid-cols-7" : "grid-cols-1"
        )}>
          {/* Day Headers */}
          {view !== 'day' && ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="py-3 text-center border-bottom border-right border-gray-100 bg-gray-50/30">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{day}</span>
            </div>
          ))}

          {/* Calendar Cells */}
          {days.map((day, i) => {
            const daySessions = filteredSessions.filter(s => isSameDay(parseISO(s.startTime), day));
            return (
              <div 
                key={day.toISOString()} 
                className={cn(
                  "min-h-[160px] p-2 border-bottom border-right border-gray-100 transition-colors group relative",
                  !isSameDay(day, currentDate) && view === 'month' && "bg-gray-50/20",
                  isToday(day) && "bg-indigo-50/30"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={cn(
                    "w-8 h-8 flex items-center justify-center rounded-full text-sm font-semibold",
                    isToday(day) ? "bg-indigo-600 text-white" : "text-gray-700"
                  )}>
                    {format(day, 'd')}
                  </span>
                  <button 
                    onClick={() => onAddSession(day)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-indigo-600 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {daySessions.map(session => (
                    <button
                      key={session.id}
                      onClick={() => onSessionClick(session)}
                      className={cn(
                        "w-full text-left p-2 rounded-xl border text-xs font-medium transition-all hover:scale-[1.02] hover:shadow-sm",
                        getSessionColor(session)
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold truncate">{session.course?.name || 'Unknown Course'}</span>
                        <span className="opacity-70 whitespace-nowrap">{format(parseISO(session.startTime), 'HH:mm')}</span>
                      </div>
                      <div className="flex items-center gap-1 opacity-80">
                        <Users className="w-3 h-3" />
                        <span>{session.currentLearnersCount}/{session.maxCapacity}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Calendar;
