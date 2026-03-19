import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  where,
  addDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { Session, Attendance, Learner, AttendanceStatus } from '../types';
import { dataService, OperationType, handleFirestoreError } from './dataService';

export const sessionService = {
  async createSession(session: Omit<Session, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'sessions'), session);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'sessions');
      return '';
    }
  },

  async updateSession(id: string, session: Partial<Session>): Promise<void> {
    try {
      await updateDoc(doc(db, 'sessions', id), session as any);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `sessions/${id}`);
    }
  },

  async cancelSession(id: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'sessions', id), { status: 'cancelled' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `sessions/${id}`);
    }
  },

  async addLearnerToSession(sessionId: string, learner: Learner): Promise<void> {
    try {
      // Create attendance record
      const attendance: Omit<Attendance, 'id'> = {
        sessionId,
        learnerId: learner.id,
        status: 'present'
      };
      await addDoc(collection(db, `sessions/${sessionId}/attendance`), attendance);
      
      // Update session count
      const session = await dataService.get<Session>('sessions', sessionId);
      if (session) {
        await updateDoc(doc(db, 'sessions', sessionId), {
          currentLearnersCount: (session.currentLearnersCount || 0) + 1
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `sessions/${sessionId}/attendance`);
    }
  },

  async updateAttendance(sessionId: string, attendanceId: string, status: AttendanceStatus, lateness?: number, earlyDeparture?: number): Promise<void> {
    try {
      await updateDoc(doc(db, `sessions/${sessionId}/attendance`, attendanceId), {
        status,
        latenessMinutes: lateness,
        earlyDepartureMinutes: earlyDeparture
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `sessions/${sessionId}/attendance/${attendanceId}`);
    }
  },

  subscribeToAttendance(sessionId: string, callback: (data: Attendance[]) => void) {
    const q = query(collection(db, `sessions/${sessionId}/attendance`));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attendance)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `sessions/${sessionId}/attendance`);
    });
  }
};
