export type UserRole = 'trainer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Course {
  id: string;
  name: string;
  description?: string;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
}

export interface Equipment {
  id: string;
  name: string;
  capacity: number;
}

export interface Learner {
  id: string;
  corpId: string;
  cqpmId: string;
  email: string;
  surname: string;
  firstName: string;
  otherProperties?: Record<string, any>;
}

export type SessionStatus = 'active' | 'cancelled';

export interface Session {
  id: string;
  courseId: string;
  trainerId: string;
  roomId: string;
  equipmentIds: string[];
  startTime: string; // ISO string
  endTime: string; // ISO string
  maxCapacity: number;
  currentLearnersCount: number;
  status: SessionStatus;
}

export type AttendanceStatus = 
  | 'present' 
  | 'absent' 
  | 'late' 
  | 'early-departure' 
  | 'no-show' 
  | 'leave' 
  | 'unplanned-absence' 
  | 'sick-child' 
  | 'external-training';

export interface Attendance {
  id: string;
  sessionId: string;
  learnerId: string;
  status: AttendanceStatus;
  latenessMinutes?: number;
  earlyDepartureMinutes?: number;
}

export interface SessionWithDetails extends Session {
  course?: Course;
  trainer?: User;
  room?: Room;
  equipment?: Equipment[];
}
