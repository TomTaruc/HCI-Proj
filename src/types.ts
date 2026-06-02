/**
 * TheraPath Typing Schema
 */

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'User' | 'Admin';
  registrationDate: string;
  isAnonymous: boolean;
}

export type CounselingType = 'Academic' | 'Family' | 'Mental Health' | 'Personal Concern' | 'Career';

export type AppointmentStatus = 'Pending' | 'Approved' | 'Completed' | 'Cancelled';

export type PriorityLevel = 'High' | 'Normal';

export interface Appointment {
  id: string;
  userId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string;
  timeSlot: string;
  concernType: CounselingType;
  status: AppointmentStatus;
  priorityLevel: PriorityLevel;
  notes?: string;
  isAnonymous: boolean;
  dateCreated: string;
  assignedAdminId?: string;
}

export interface CounselingRecord {
  id: string;
  appointmentId: string;
  clientId: string;
  clientName: string;
  counselorName: string;
  counselingType: CounselingType;
  sessionDate: string;
  durationMinutes: number;
  sessionNotes: string;
  followUpRequired: boolean;
  followUpDate?: string;
}

export type AnnouncementCategory = 'Schedule' | 'Event' | 'Career' | 'Service';

export interface Announcement {
  id: string;
  title: string;
  category: AnnouncementCategory;
  priorityLevel: PriorityLevel;
  description: string;
  datePosted: string;
  expiryDate?: string;
  adminName: string;
}

export interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  dateSubmitted: string;
  status: 'Pending' | 'Responded';
  response?: string;
  userId?: string; // Optional if logged in or anonymous
  isAnonymous: boolean;
}

export interface FollowUpReminder {
  id: string;
  clientId: string;
  clientName: string;
  concern: string;
  counselorName: string;
  lastSessionDate: string;
  dueDate: string;
  priorityLevel: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed' | 'Sent';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'Approval' | 'Reminder' | 'Announcement' | 'Cancellation' | 'System';
  date: string;
  isRead: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'User' | 'Counselor';
  text: string;
  timestamp: string;
}
