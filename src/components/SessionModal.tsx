import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Clock, MapPin, Users, BookOpen, Wrench, Plus } from 'lucide-react';
import { format, addHours, startOfHour } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Course, User, Room, Equipment, Session } from '../types';
import { sessionService } from '../services/sessionService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SessionModalProps {
  initialDate: Date;
  onClose: () => void;
  onSave: () => void;
  courses: Course[];
  trainers: User[];
  rooms: Room[];
  equipments: Equipment[];
}

const SessionModal: React.FC<SessionModalProps> = ({ 
  initialDate, 
  onClose, 
  onSave,
  courses,
  trainers,
  rooms,
  equipments
}) => {
  const [courseId, setCourseId] = useState('');
  const [trainerId, setTrainerId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [selectedEquipmentIds, setSelectedEquipmentIds] = useState<string[]>([]);
  const [startTime, setStartTime] = useState(format(startOfHour(addHours(initialDate, 9)), "yyyy-MM-dd'T'HH:mm"));
  const [endTime, setEndTime] = useState(format(startOfHour(addHours(initialDate, 17)), "yyyy-MM-dd'T'HH:mm"));
  const [maxCapacity, setMaxCapacity] = useState(0);

  useEffect(() => {
    // Calculate max capacity based on room and equipment
    const room = rooms.find(r => r.id === roomId);
    const selectedEquip = equipments.filter(e => selectedEquipmentIds.includes(e.id));
    
    let capacities = [];
    if (room) capacities.push(room.capacity);
    selectedEquip.forEach(e => capacities.push(e.capacity));
    
    if (capacities.length > 0) {
      setMaxCapacity(Math.min(...capacities));
    } else {
      setMaxCapacity(0);
    }
  }, [roomId, selectedEquipmentIds, rooms, equipments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !trainerId || !roomId || !startTime || !endTime || maxCapacity <= 0) {
      alert('Please fill all required fields');
      return;
    }

    const newSession: Omit<Session, 'id'> = {
      courseId,
      trainerId,
      roomId,
      equipmentIds: selectedEquipmentIds,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      maxCapacity,
      currentLearnersCount: 0,
      status: 'active'
    };

    await sessionService.createSession(newSession);
    onSave();
  };

  const toggleEquipment = (id: string) => {
    setSelectedEquipmentIds(prev => 
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-2xl">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">New Training Session</h2>
              <p className="text-indigo-100 text-sm">Schedule a new session on the calendar</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Course
              </label>
              <select 
                value={courseId} 
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                required
              >
                <option value="">Select Course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Users className="w-4 h-4" /> Trainer
              </label>
              <select 
                value={trainerId} 
                onChange={(e) => setTrainerId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                required
              >
                <option value="">Select Trainer</option>
                {trainers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Room
              </label>
              <select 
                value={roomId} 
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                required
              >
                <option value="">Select Room</option>
                {rooms.map(r => <option key={r.id} value={r.id}>{r.name} (Cap: {r.capacity})</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Users className="w-4 h-4" /> Max Capacity
              </label>
              <div className="relative">
                <input 
                  type="number" 
                  value={maxCapacity} 
                  onChange={(e) => setMaxCapacity(parseInt(e.target.value) || 0)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  required
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                  Auto-calculated
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-4 h-4" /> Start Time
              </label>
              <input 
                type="datetime-local" 
                value={startTime} 
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-4 h-4" /> End Time
              </label>
              <input 
                type="datetime-local" 
                value={endTime} 
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                required
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Wrench className="w-4 h-4" /> Required Equipment
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {equipments.map(eq => (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => toggleEquipment(eq.id)}
                  className={cn(
                    "p-3 rounded-2xl border text-sm font-medium transition-all text-left flex items-center justify-between",
                    selectedEquipmentIds.includes(eq.id) 
                      ? "bg-indigo-50 border-indigo-200 text-indigo-700" 
                      : "bg-white border-gray-100 text-gray-600 hover:border-gray-200"
                  )}
                >
                  <span>{eq.name}</span>
                  {selectedEquipmentIds.includes(eq.id) && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit"
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 transform active:scale-[0.98]"
            >
              Create Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SessionModal;
