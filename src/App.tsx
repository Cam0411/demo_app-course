import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calendar as CalendarIcon, 
  Users, 
  BookOpen, 
  MapPin, 
  Wrench, 
  LogOut, 
  Plus, 
  Search,
  LayoutDashboard,
  Bell,
  Settings,
  User as UserIcon
} from 'lucide-react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from './firebase';
import { authService } from './services/authService';
import { dataService } from './services/dataService';
import { sessionService } from './services/sessionService';
import { 
  Session, 
  SessionWithDetails, 
  Course, 
  User, 
  Room, 
  Equipment, 
  Learner 
} from './types';
import Calendar from './components/Calendar';
import SessionDetails from './components/SessionDetails';
import SessionModal from './components/SessionModal';
import CourseManagement from './components/CourseManagement';
import LearnerManagement from './components/LearnerManagement';
import RoomManagement from './components/RoomManagement';
import EquipmentManagement from './components/EquipmentManagement';
import Notifications from './components/Notifications';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const App: React.FC = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [sessions, setSessions] = useState<SessionWithDetails[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [trainers, setTrainers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [learners, setLearners] = useState<Learner[]>([]);
  const [selectedSession, setSelectedSession] = useState<SessionWithDetails | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [initialDate, setInitialDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'courses' | 'learners' | 'rooms' | 'equipment' | 'notifications' | 'profile'>('dashboard');
  const [filters, setFilters] = useState({
    user: undefined,
    course: undefined,
    room: undefined,
    equipment: undefined
  });

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Data fetching
  const fetchData = useCallback(async () => {
    if (!user) return;

    const [c, t, r, e, l] = await Promise.all([
      dataService.list<Course>('courses'),
      dataService.list<User>('users'),
      dataService.list<Room>('rooms'),
      dataService.list<Equipment>('equipment'),
      dataService.list<Learner>('learners')
    ]);

    setCourses(c);
    setTrainers(t);
    setRooms(r);
    setEquipments(e);
    setLearners(l);

    // Seed data if empty
    if (c.length === 0) seedData();
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Real-time sessions
  useEffect(() => {
    if (!user) return;
    const unsubscribe = dataService.subscribe<Session>('sessions', (data) => {
      const enriched = data.map(s => ({
        ...s,
        course: courses.find(c => c.id === s.courseId),
        trainer: trainers.find(t => t.id === s.trainerId),
        room: rooms.find(r => r.id === s.roomId),
        equipment: equipments.filter(eq => s.equipmentIds.includes(eq.id))
      }));
      setSessions(enriched);
    });
    return () => unsubscribe();
  }, [user, courses, trainers, rooms, equipments]);

  const seedData = async () => {
    const sampleCourses: Course[] = [
      { id: 'c1', name: 'Advanced React Patterns', description: 'Deep dive into React hooks and performance' },
      { id: 'c2', name: 'Cloud Infrastructure', description: 'Managing scalable systems on AWS/GCP' },
      { id: 'c3', name: 'UI/UX Design Principles', description: 'Designing intuitive and beautiful interfaces' }
    ];
    const sampleRooms: Room[] = [
      { id: 'r1', name: 'Innovation Lab', capacity: 20 },
      { id: 'r2', name: 'Workshop Room A', capacity: 12 },
      { id: 'r3', name: 'Executive Suite', capacity: 8 }
    ];
    const sampleEquipment: Equipment[] = [
      { id: 'e1', name: 'VR Headsets', capacity: 10 },
      { id: 'e2', name: 'MacBook Pro M3', capacity: 15 },
      { id: 'e3', name: '3D Printer', capacity: 5 }
    ];
    const sampleLearners: Learner[] = [
      { id: 'l1', corpId: 'CORP001', cqpmId: 'CQPM123', email: 'john.doe@example.com', surname: 'Doe', firstName: 'John' },
      { id: 'l2', corpId: 'CORP002', cqpmId: 'CQPM456', email: 'jane.smith@example.com', surname: 'Smith', firstName: 'Jane' },
      { id: 'l3', corpId: 'CORP003', cqpmId: 'CQPM789', email: 'bob.wilson@example.com', surname: 'Wilson', firstName: 'Bob' }
    ];

    await Promise.all([
      ...sampleCourses.map(c => dataService.create('courses', c)),
      ...sampleRooms.map(r => dataService.create('rooms', r)),
      ...sampleEquipment.map(e => dataService.create('equipment', e)),
      ...sampleLearners.map(l => dataService.create('learners', l))
    ]);
    fetchData();
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-10 text-center space-y-8 border border-gray-100">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center shadow-lg shadow-indigo-200">
            <CalendarIcon className="w-10 h-10 text-white" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">Training Planner</h1>
            <p className="text-gray-500">Manage your training schedules, learners, and attendance in one place.</p>
          </div>
          <button 
            onClick={() => authService.login()}
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3"
          >
            <UserIcon className="w-5 h-5" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                  <CalendarIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Sessions</p>
                  <p className="text-2xl font-bold text-gray-900">{sessions.length}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Learners</p>
                  <p className="text-2xl font-bold text-gray-900">{learners.length}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Courses</p>
                  <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Rooms</p>
                  <p className="text-2xl font-bold text-gray-900">{rooms.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Weekly Schedule</h2>
                <button 
                  onClick={() => setActiveTab('calendar')}
                  className="text-indigo-600 font-bold text-sm hover:underline"
                >
                  View Full Calendar
                </button>
              </div>
              <Calendar 
                sessions={sessions}
                onSessionClick={setSelectedSession}
                onAddSession={(date) => {
                  setInitialDate(date);
                  setShowAddModal(true);
                }}
                filters={filters}
                setFilters={setFilters}
                courses={courses}
                trainers={trainers}
                rooms={rooms}
                equipments={equipments}
              />
            </div>
          </div>
        );
      case 'calendar':
        return (
          <Calendar 
            sessions={sessions}
            onSessionClick={setSelectedSession}
            onAddSession={(date) => {
              setInitialDate(date);
              setShowAddModal(true);
            }}
            filters={filters}
            setFilters={setFilters}
            courses={courses}
            trainers={trainers}
            rooms={rooms}
            equipments={equipments}
          />
        );
      case 'courses':
        return <CourseManagement />;
      case 'learners':
        return <LearnerManagement />;
      case 'rooms':
        return <RoomManagement />;
      case 'equipment':
        return <EquipmentManagement />;
      case 'notifications':
        return <Notifications />;
      case 'profile':
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-black tracking-tight text-gray-900">Profile</h1>
                <p className="text-gray-500 font-medium">Manage your account and preferences</p>
              </div>
              <button 
                onClick={() => authService.logout()}
                className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 rounded-2xl font-bold hover:bg-red-100 transition-all"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-1 space-y-6">
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm text-center">
                  <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-3xl font-black mx-auto mb-4">
                    {user.displayName?.[0] || 'U'}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">{user.displayName}</h2>
                  <p className="text-gray-500 text-sm mb-6">{user.email}</p>
                  <div className="inline-flex items-center gap-2 px-4 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider">
                    {user.role}
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 space-y-6">
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-6">Account Details</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <span className="text-gray-500 font-medium">Full Name</span>
                      <span className="text-gray-900 font-bold">{user.displayName}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <span className="text-gray-500 font-medium">Email Address</span>
                      <span className="text-gray-900 font-bold">{user.email}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <span className="text-gray-500 font-medium">Role</span>
                      <span className="text-gray-900 font-bold capitalize">{user.role}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <span className="text-gray-500 font-medium">Account ID</span>
                      <span className="text-gray-900 font-mono text-xs">{user.uid}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
        {/* Sidebar */}
        <aside className="w-20 lg:w-64 bg-white border-r border-gray-100 flex flex-col transition-all duration-300">
          <div className="p-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-indigo-100">
              <CalendarIcon className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl text-gray-900 hidden lg:block">Planner</span>
          </div>

          <nav className="flex-1 px-4 space-y-2 mt-4">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl font-bold transition-all",
                activeTab === 'dashboard' ? "bg-indigo-50 text-indigo-600" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              )}
            >
              <LayoutDashboard className="w-6 h-6" />
              <span className="hidden lg:block">Dashboard</span>
            </button>
            <button 
              onClick={() => setActiveTab('calendar')}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl font-bold transition-all",
                activeTab === 'calendar' ? "bg-indigo-50 text-indigo-600" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              )}
            >
              <CalendarIcon className="w-6 h-6" />
              <span className="hidden lg:block">Calendar</span>
            </button>
            <button 
              onClick={() => setActiveTab('courses')}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl font-bold transition-all",
                activeTab === 'courses' ? "bg-indigo-50 text-indigo-600" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              )}
            >
              <BookOpen className="w-6 h-6" />
              <span className="hidden lg:block">Courses</span>
            </button>
            <button 
              onClick={() => setActiveTab('learners')}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl font-bold transition-all",
                activeTab === 'learners' ? "bg-indigo-50 text-indigo-600" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              )}
            >
              <Users className="w-6 h-6" />
              <span className="hidden lg:block">Learners</span>
            </button>
            <button 
              onClick={() => setActiveTab('rooms')}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl font-bold transition-all",
                activeTab === 'rooms' ? "bg-indigo-50 text-indigo-600" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              )}
            >
              <MapPin className="w-6 h-6" />
              <span className="hidden lg:block">Rooms</span>
            </button>
            <button 
              onClick={() => setActiveTab('equipment')}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl font-bold transition-all",
                activeTab === 'equipment' ? "bg-indigo-50 text-indigo-600" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              )}
            >
              <Wrench className="w-6 h-6" />
              <span className="hidden lg:block">Equipment</span>
            </button>
            <button 
              onClick={() => setActiveTab('notifications')}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl font-bold transition-all",
                activeTab === 'notifications' ? "bg-indigo-50 text-indigo-600" : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
              )}
            >
              <Bell className="w-6 h-6" />
              <span className="hidden lg:block">Notifications</span>
            </button>
          </nav>

          <div className="p-4 border-t border-gray-100 space-y-2">
            <div 
              onClick={() => setActiveTab('profile')}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer",
                activeTab === 'profile' ? "bg-indigo-50" : "hover:bg-gray-50"
              )}
            >
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold shrink-0">
                {user.displayName?.[0] || 'U'}
              </div>
              <div className="hidden lg:block overflow-hidden">
                <p className="font-bold text-sm text-gray-900 truncate">{user.displayName}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <button 
              onClick={() => authService.logout()}
              className="w-full flex items-center gap-3 p-3 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-xl font-bold transition-all"
            >
              <LogOut className="w-6 h-6" />
              <span className="hidden lg:block">Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0">
            <div className="flex items-center gap-4 flex-1 max-w-xl">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search sessions, learners..." 
                  className="w-full pl-12 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-2.5 bg-gray-50 text-gray-500 rounded-xl hover:bg-gray-100 transition-all">
                <Settings className="w-5 h-5" />
              </button>
              <div className="h-8 w-px bg-gray-100 mx-2" />
              <button 
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
              >
                <Plus className="w-5 h-5" />
                <span>Schedule Session</span>
              </button>
            </div>
          </header>

          <div className="flex-1 p-8 overflow-auto">
            {renderContent()}
          </div>
        </main>

        {/* Modals */}
        {selectedSession && (
          <SessionDetails 
            session={selectedSession} 
            onClose={() => setSelectedSession(null)}
            onUpdate={fetchData}
          />
        )}

        {showAddModal && (
          <SessionModal 
            initialDate={initialDate}
            onClose={() => setShowAddModal(false)}
            onSave={() => {
              setShowAddModal(false);
              fetchData();
            }}
            courses={courses}
            trainers={trainers}
            rooms={rooms}
            equipments={equipments}
          />
        )}
      </div>
  );
};


export default App;
