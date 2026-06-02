import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import dns from "dns";
import bcrypt from "bcryptjs";

dotenv.config();

// Supabase Connection
const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

const supabaseClient = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

if (isSupabaseConfigured) {
  console.log("Supabase Centralized PostgreSQL database client connected successfully!");
} else {
  console.log("Supabase credentials not configured in environment. Running TheraPath in-memory PostgreSQL simulation engine with relational constraints...");
}

// -------------------------------------------------------------
// Core Relational Types
// -------------------------------------------------------------

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'User' | 'Admin';
  isAnonymous: boolean;
  registrationDate: string;
}

export interface PasswordRecord {
  email: string;
  passwordHash: string;
}

export interface Counselor {
  id: string;
  name: string;
  role: string;
  degree: string;
  email: string;
  photo?: string;
  specialization: string;
  availability: string;
  contactInfo: string;
}

export interface Appointment {
  id: string;
  userId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string;
  timeSlot: string;
  concernType: string;
  status: 'Pending' | 'Approved' | 'Completed' | 'Cancelled';
  priorityLevel: 'High' | 'Normal';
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
  counselingType: string;
  sessionDate: string;
  durationMinutes: number;
  sessionNotes: string;
  followUpRequired: boolean;
  followUpDate?: string;
}

export interface Announcement {
  id: string;
  title: string;
  category: 'Schedule' | 'Event' | 'Career' | 'Service';
  priorityLevel: 'High' | 'Normal';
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
  userId?: string;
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

export interface ServerChatMessage {
  id: string;
  userId: string;
  clientName: string;
  sender: 'User' | 'Counselor';
  text: string;
  timestamp: string;
}

// -------------------------------------------------------------
// Bidirectional Mapping Conversions (Postgres snake_case <-> Typescript camelCase)
// -------------------------------------------------------------

function mapProfile(row: any): Profile {
  return {
    id: row.id,
    fullName: row.full_name || row.fullName || "",
    email: row.email || "",
    phone: row.phone || "",
    role: row.role || "User",
    isAnonymous: !!(row.is_anonymous !== undefined ? row.is_anonymous : row.isAnonymous),
    registrationDate: row.registration_date || row.registrationDate || new Date().toISOString()
  };
}

function mapCounselor(row: any): Counselor {
  return {
    id: row.id,
    name: row.name || "",
    role: row.role || "",
    degree: row.degree || "",
    email: row.email || "",
    photo: row.photo_url || row.photo,
    specialization: row.specialization || "",
    availability: row.availability || "",
    contactInfo: row.contact_info || row.contactInfo || ""
  };
}

function mapAppointment(row: any): Appointment {
  return {
    id: row.id,
    userId: row.user_id || row.userId || "",
    clientName: row.client_name || row.clientName || "",
    clientEmail: row.client_email || row.clientEmail || "",
    clientPhone: row.client_phone || row.clientPhone || "",
    date: row.date || "",
    timeSlot: row.time_slot || row.timeSlot || "",
    concernType: row.concern_type || row.concernType || "",
    status: row.status || "Pending",
    priorityLevel: row.priority_level || row.priorityLevel || "Normal",
    notes: row.notes || "",
    isAnonymous: !!(row.is_anonymous !== undefined ? row.is_anonymous : row.isAnonymous),
    dateCreated: row.date_created || row.dateCreated || new Date().toISOString(),
    assignedAdminId: row.assigned_admin_id || row.assignedAdminId || undefined
  };
}

function mapRecord(row: any): CounselingRecord {
  return {
    id: row.id,
    appointmentId: row.appointment_id || row.appointmentId || "",
    clientId: row.client_id || row.clientId || "",
    clientName: row.client_name || row.clientName || "",
    counselorName: row.counselor_name || row.counselorName || "",
    counselingType: row.counseling_type || row.counselingType || "",
    sessionDate: row.session_date || row.sessionDate || "",
    durationMinutes: Number(row.duration_minutes !== undefined ? row.duration_minutes : row.durationMinutes || 45),
    sessionNotes: row.session_notes || row.sessionNotes || "",
    followUpRequired: !!(row.follow_up_required !== undefined ? row.follow_up_required : row.followUpRequired),
    followUpDate: row.follow_up_date || row.followUpDate || undefined
  };
}

function mapAnnouncement(row: any): Announcement {
  return {
    id: row.id,
    title: row.title || "",
    category: row.category || "Service",
    priorityLevel: row.priority_level || row.priorityLevel || "Normal",
    description: row.description || "",
    datePosted: row.date_posted || row.datePosted || new Date().toISOString(),
    expiryDate: row.expiry_date || row.expiryDate || undefined,
    adminName: row.admin_name || row.adminName || ""
  };
}

function mapInquiry(row: any): Inquiry {
  return {
    id: row.id,
    fullName: row.full_name || row.fullName || "",
    email: row.email || "",
    subject: row.subject || "",
    message: row.message || "",
    dateSubmitted: row.date_submitted || row.dateSubmitted || new Date().toISOString(),
    status: row.status || "Pending",
    response: row.response || undefined,
    userId: row.user_id || row.userId || undefined,
    isAnonymous: !!(row.is_anonymous !== undefined ? row.is_anonymous : row.isAnonymous)
  };
}

function mapReminder(row: any): FollowUpReminder {
  return {
    id: row.id,
    clientId: row.client_id || row.clientId || "",
    clientName: row.client_name || row.clientName || "",
    concern: row.concern || "",
    counselorName: row.counselor_name || row.counselorName || "",
    lastSessionDate: row.last_session_date || row.lastSessionDate || "",
    dueDate: row.due_date || row.dueDate || "",
    priorityLevel: row.priority_level || row.priorityLevel || "Normal",
    status: row.status || "Pending"
  };
}

function mapNotification(row: any): Notification {
  return {
    id: row.id,
    userId: row.user_id || row.userId || "",
    title: row.title || "",
    message: row.message || "",
    type: row.type || "System",
    date: row.date || new Date().toISOString(),
    isRead: !!(row.is_read !== undefined ? row.is_read : row.isRead)
  };
}

function mapChatMessage(row: any): ServerChatMessage {
  return {
    id: row.id,
    userId: row.user_id || row.userId || "",
    clientName: row.client_name || row.clientName || "",
    sender: row.sender || "User",
    text: row.text || "",
    timestamp: row.timestamp || new Date().toISOString()
  };
}

// -------------------------------------------------------------
// In-Memory Relational Datastore Backup / Seeding
// -------------------------------------------------------------

let dbProfiles: Profile[] = [
  {
    id: "user-1",
    fullName: "Juan Dela Cruz",
    email: "juan@example.com",
    phone: "+63 912 345 6789",
    role: "User",
    isAnonymous: false,
    registrationDate: "2024-01-10T08:00:00.000Z",
  },
  {
    id: "user-2",
    fullName: "Maria Santos",
    email: "maria@example.com",
    phone: "+63 912 345 6791",
    role: "User",
    isAnonymous: false,
    registrationDate: "2024-01-15T09:30:00.000Z",
  },
  {
    id: "admin-1",
    fullName: "Dr. Aliyah Felipe",
    email: "admin@therapath.com",
    phone: "+63 912 345 6788",
    role: "Admin",
    isAnonymous: false,
    registrationDate: "2023-01-01T08:00:00.000Z",
  }
];

let dbPasswords: PasswordRecord[] = [
  { email: "juan@example.com", passwordHash: bcrypt.hashSync("user123", 10) },
  { email: "maria@example.com", passwordHash: bcrypt.hashSync("user123", 10) },
  { email: "admin@therapath.com", passwordHash: bcrypt.hashSync("admin123", 10) }
];

let dbCounselors: Counselor[] = [
  {
    id: "c-1",
    name: "Dr. Aliyah Felipe",
    role: "Guidance Counselor",
    degree: "Ph.D. in Counseling Psychology",
    email: "admin@therapath.com",
    specialization: "Academic Stress & Cognitive Coping",
    availability: "Mondays & Wednesdays: 8:00 AM - 4:00 PM",
    contactInfo: "+63 912 345 6788 (ext. 101)"
  },
  {
    id: "c-2",
    name: "Dr. Erika Cruz",
    role: "Mental Health Counselor",
    degree: "M.A. in Clinical Psychology & Career Coaching",
    email: "erika.cruz@therapath.com",
    specialization: "Career Direction & Placement Anxiety",
    availability: "Tuesdays & Thursdays: 9:00 AM - 5:00 PM",
    contactInfo: "+63 912 345 6795"
  },
  {
    id: "c-3",
    name: "Dr. Ariel Ocampo",
    role: "Community Wellness Counselor",
    degree: "Psy.D. in Community & Family Wellness",
    email: "ariel.ocampo@therapath.com",
    specialization: "Family Healing & Parental Guidance",
    availability: "Fridays & Saturdays: 10:00 AM - 3:00 PM",
    contactInfo: "+63 912 345 6801"
  }
];

let dbAppointments: Appointment[] = [
  {
    id: "REF-00123",
    userId: "user-1",
    clientName: "Juan Dela Cruz",
    clientEmail: "juan@example.com",
    clientPhone: "+63 912 345 6789",
    date: "2026-06-15",
    timeSlot: "10:00 AM",
    concernType: "Academic",
    status: "Approved",
    priorityLevel: "Normal",
    notes: "Need guidance on course selection for next semester",
    isAnonymous: false,
    dateCreated: "2026-05-15T06:30:00.000Z",
  },
  {
    id: "REF-00124",
    userId: "user-2",
    clientName: "Maria Santos",
    clientEmail: "maria@example.com",
    clientPhone: "+63 912 345 6791",
    date: "2026-06-02",
    timeSlot: "02:00 PM",
    concernType: "Career",
    status: "Pending",
    priorityLevel: "High",
    notes: "Exploring career options after graduation",
    isAnonymous: false,
    dateCreated: "2026-05-24T10:20:00.000Z",
  },
  {
    id: "REF-00125",
    userId: "user-3",
    clientName: "Ana Garcia",
    clientEmail: "ana@example.com",
    clientPhone: "+63 912 345 6790",
    date: "2024-02-22",
    timeSlot: "10:30 AM",
    concernType: "Family Concern",
    status: "Completed",
    priorityLevel: "Normal",
    notes: "Family session regarding boundary settings.",
    isAnonymous: false,
    dateCreated: "2024-02-10T11:45:00.000Z",
  }
];

let dbRecords: CounselingRecord[] = [
  {
    id: "REC-001",
    appointmentId: "REF-00123",
    clientId: "user-1",
    clientName: "Juan Dela Cruz",
    counselorName: "Dr. Aliyah Felipe",
    counselingType: "Academic",
    sessionDate: "2026-05-20",
    durationMinutes: 45,
    sessionNotes: "Student is struggling with time management. Discussed strategies for prioritizing tasks and creating a study schedule. Recommended follow-up in 2 weeks.",
    followUpRequired: true,
    followUpDate: "2026-06-03",
  }
];

let dbAnnouncements: Announcement[] = [
  {
    id: "ann-1",
    title: "New Counseling Hours Extended",
    category: "Schedule",
    priorityLevel: "High",
    description: "Starting next week, we will be extending our counseling hours. We will now be available Monday through Friday from 8:00 AM to 6:00 PM, and Saturdays from 9:00 AM to 2:00 PM.",
    datePosted: "2026-05-20T08:00:00.000Z",
    expiryDate: "2026-07-20",
    adminName: "Dr. Aliyah Felipe",
  },
  {
    id: "ann-2",
    title: "Mental Health Awareness Week",
    category: "Event",
    priorityLevel: "High",
    description: "Join us for Mental Health Awareness Week from April 1 to April 5. We will be hosting interactive workshops, wellness seminars, and private mini-sessions. All community members are welcome.",
    datePosted: "2026-05-18T10:00:00.000Z",
    expiryDate: "2026-07-06",
    adminName: "Dr. Aliyah Felipe",
  }
];

let dbInquiries: Inquiry[] = [
  {
    id: "inq-1",
    fullName: "Sarah Anderson",
    email: "sarah@example.com",
    subject: "Group Counseling Sessions",
    message: "I would like to know more about the group counseling sessions. What topics are covered and how can I join? Thanks!",
    dateSubmitted: "2026-05-29T11:30:00.000Z",
    status: "Pending",
    userId: "user-2",
    isAnonymous: false,
  }
];

let dbFollowUpReminders: FollowUpReminder[] = [
  {
    id: "rem-1",
    clientId: "user-1",
    clientName: "Juan Dela Cruz",
    concern: "Time Management Issues",
    counselorName: "Dr. Aliyah Felipe",
    lastSessionDate: "2026-05-20",
    dueDate: "2026-06-03",
    priorityLevel: "High",
    status: "Pending",
  }
];

let dbNotifications: Notification[] = [];

let dbChatMessages: ServerChatMessage[] = [];

const generateUUID = () => `pKey-${Math.floor(100000 + Math.random() * 900000)}`;

// -------------------------------------------------------------
// CENTRALIZED RELATIONAL PERSISTENCE MANAGER
// -------------------------------------------------------------

export const db = {
  // Authentication & Users
  async findUserByEmail(email: string): Promise<Profile | null> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("profiles")
        .select("*")
        .eq("email", email.toLowerCase())
        .maybeSingle();
      if (error) throw error;
      return data ? mapProfile(data) : null;
    }
    const local = dbProfiles.find(u => u.email.toLowerCase() === email.toLowerCase());
    return local ? local : null;
  },

  async verifyPassword(email: string, pass: string): Promise<boolean> {
    const matched = dbPasswords.find(p => p.email.toLowerCase() === email.toLowerCase());
    return matched ? bcrypt.compareSync(pass, matched.passwordHash) : false;
  },

  async createUser(profile: Omit<Profile, "id" | "registrationDate">, pass: string): Promise<Profile> {
    const id = generateUUID();
    const date = new Date().toISOString();
    const newProfile: Profile = {
      id,
      registrationDate: date,
      ...profile
    };

    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
         .from("profiles")
         .insert({
           id,
           full_name: profile.fullName,
           email: profile.email.toLowerCase(),
           phone: profile.phone,
           role: profile.role,
           is_anonymous: profile.isAnonymous,
           registration_date: date
         })
         .select()
         .single();
      if (error) {
        console.error("Supabase Profile insert failed:", error.message);
        throw error;
      }
      
      // Also sync to memory datastore password cache
      const hash = bcrypt.hashSync(pass, 10);
      dbPasswords.push({ email: profile.email.toLowerCase(), passwordHash: hash });
      
      return mapProfile(data);
    }

    const existing = dbProfiles.some(u => u.email.toLowerCase() === profile.email.toLowerCase());
    if (existing) {
      throw new Error(`Migration relational conflict: Email ${profile.email} already exists.`);
    }

    const phoneExisting = dbProfiles.some(u => profile.phone && u.phone === profile.phone);
    if (phoneExisting) {
      throw new Error(`Migration relational conflict: Phone number ${profile.phone} already exists.`);
    }

    dbProfiles.push(newProfile);
    const hash = bcrypt.hashSync(pass, 10);
    dbPasswords.push({ email: profile.email.toLowerCase(), passwordHash: hash });
    return newProfile;
  },

  async getProfiles(): Promise<Profile[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.from("profiles").select("*");
      if (error) throw error;
      return (data || []).map(mapProfile);
    }
    return dbProfiles;
  },

  async createProfile(profile: Profile): Promise<Profile> {
    if (isSupabaseConfigured && supabaseClient) {
      const { error } = await supabaseClient.from("profiles").insert({
        id: profile.id,
        full_name: profile.fullName,
        email: profile.email,
        phone: profile.phone,
        role: profile.role,
        is_anonymous: profile.isAnonymous,
        registration_date: profile.registrationDate
      });
      if (error) throw error;
    } else {
      dbProfiles.push(profile);
    }
    return profile;
  },

  async deleteProfile(id: string): Promise<void> {
    if (isSupabaseConfigured && supabaseClient) {
      const { error } = await supabaseClient.from("profiles").delete().eq("id", id);
      if (error) throw error;
    } else {
      dbProfiles = dbProfiles.filter(p => p.id !== id);
      dbAppointments = dbAppointments.filter(a => a.userId !== id);
      dbNotifications = dbNotifications.filter(n => n.userId !== id);
      dbInquiries = dbInquiries.filter(i => i.userId !== id);
      dbFollowUpReminders = dbFollowUpReminders.filter(r => r.clientId !== id);
    }
  },

  async updateProfileRole(id: string, role: 'User' | 'Admin'): Promise<void> {
    if (isSupabaseConfigured && supabaseClient) {
      const { error } = await supabaseClient.from("profiles").update({ role }).eq("id", id);
      if (error) throw error;
    } else {
      const p = dbProfiles.find(u => u.id === id);
      if (p) {
        p.role = role;
      }
    }
  },

  // Appointments
  async getAppointments(): Promise<Appointment[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("appointments")
        .select("*")
        .order("date_created", { ascending: false });
      if (error) throw error;
      return (data || []).map(mapAppointment);
    }
    return dbAppointments;
  },

  async getAppointmentsForUser(userId: string): Promise<Appointment[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("appointments")
        .select("*")
        .eq("user_id", userId)
        .order("date_created", { ascending: false });
      if (error) throw error;
      return (data || []).map(mapAppointment);
    }
    return dbAppointments.filter(a => a.userId === userId);
  },

  async createAppointment(appt: Omit<Appointment, "id" | "dateCreated">): Promise<Appointment> {
    const id = `REF-${Math.floor(10000 + Math.random() * 90000)}`;
    const dateCreated = new Date().toISOString();
    const newAppt: Appointment = {
      id,
      dateCreated,
      ...appt
    };

    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("appointments")
        .insert({
          id,
          user_id: appt.userId,
          client_name: appt.clientName,
          client_email: appt.clientEmail,
          client_phone: appt.clientPhone,
          date: appt.date,
          time_slot: appt.timeSlot,
          concern_type: appt.concernType,
          status: appt.status,
          priority_level: appt.priorityLevel,
          notes: appt.notes,
          is_anonymous: appt.isAnonymous,
          date_created: dateCreated
        })
        .select()
        .single();
      if (error) throw error;
      return mapAppointment(data);
    }

    dbAppointments.unshift(newAppt);
    return newAppt;
  },

  async updateAppointmentStatus(id: string, status: Appointment['status'], priorityLevel?: Appointment['priorityLevel'], assignedAdminId?: string): Promise<Appointment | null> {
    if (isSupabaseConfigured && supabaseClient) {
      const updates: any = { status };
      if (priorityLevel) updates.priority_level = priorityLevel;
      if (assignedAdminId) updates.assigned_admin_id = assignedAdminId;
      
      const { data, error } = await supabaseClient.from("appointments").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return mapAppointment(data);
    }

    const appt = dbAppointments.find(a => a.id === id);
    if (appt) {
      appt.status = status;
      if (priorityLevel) appt.priorityLevel = priorityLevel;
      if (assignedAdminId) appt.assignedAdminId = assignedAdminId;
      return appt;
    }
    return null;
  },

  async updateAppointmentReschedule(id: string, date: string, timeSlot: string): Promise<Appointment | null> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("appointments")
        .update({ date, time_slot: timeSlot, status: "Pending" })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return mapAppointment(data);
    }

    const appt = dbAppointments.find(a => a.id === id);
    if (appt) {
      appt.date = date;
      appt.timeSlot = timeSlot;
      appt.status = "Pending";
      return appt;
    }
    return null;
  },

  // Counselors
  async getCounselors(): Promise<Counselor[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.from("counselors").select("*");
      if (error) throw error;
      return (data || []).map(mapCounselor);
    }
    return dbCounselors;
  },

  // Records
  async getRecords(): Promise<CounselingRecord[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.from("records").select("*");
      if (error) throw error;
      return (data || []).map(mapRecord);
    }
    return dbRecords;
  },

  async createRecord(rec: Omit<CounselingRecord, "id">): Promise<CounselingRecord> {
    const id = `REC-${Math.floor(100000 + Math.random() * 900000)}`;
    const newRec: CounselingRecord = {
      id,
      ...rec
    };

    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("records")
        .insert({
          id,
          appointment_id: rec.appointmentId,
          client_id: rec.clientId,
          client_name: rec.clientName,
          counselor_name: rec.counselorName,
          counseling_type: rec.counselingType,
          session_date: rec.sessionDate,
          duration_minutes: Number(rec.durationMinutes),
          session_notes: rec.sessionNotes,
          follow_up_required: rec.followUpRequired,
          follow_up_date: rec.followUpDate
        })
        .select()
        .single();
      if (error) throw error;
      return mapRecord(data);
    }

    dbRecords.unshift(newRec);
    return newRec;
  },

  // Announcements
  async getAnnouncements(): Promise<Announcement[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.from("announcements").select("*").order("date_posted", { ascending: false });
      if (error) throw error;
      return (data || []).map(mapAnnouncement);
    }
    return dbAnnouncements;
  },

  async createAnnouncement(ann: Omit<Announcement, "id" | "datePosted">): Promise<Announcement> {
    const id = `ann-${Math.floor(100000 + Math.random() * 900000)}`;
    const datePosted = new Date().toISOString();
    const newAnn: Announcement = { id, datePosted, ...ann };

    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("announcements")
        .insert({
          id,
          title: ann.title,
          category: ann.category,
          priority_level: ann.priorityLevel,
          description: ann.description,
          date_posted: datePosted,
          expiry_date: ann.expiryDate,
          admin_name: ann.adminName
        })
        .select()
        .single();
      if (error) throw error;
      return mapAnnouncement(data);
    }

    dbAnnouncements.unshift(newAnn);
    return newAnn;
  },

  async deleteAnnouncement(id: string): Promise<void> {
    if (isSupabaseConfigured && supabaseClient) {
      const { error } = await supabaseClient.from("announcements").delete().eq("id", id);
      if (error) throw error;
    } else {
      dbAnnouncements = dbAnnouncements.filter(a => a.id !== id);
    }
  },

  // Inquiries
  async getInquiries(): Promise<Inquiry[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.from("inquiries").select("*").order("date_submitted", { ascending: false });
      if (error) throw error;
      return (data || []).map(mapInquiry);
    }
    return dbInquiries;
  },

  async createInquiry(inq: Omit<Inquiry, "id" | "dateSubmitted">): Promise<Inquiry> {
    const id = `inq-${Math.floor(100000 + Math.random() * 900000)}`;
    const dateSubmitted = new Date().toISOString();
    const newInq: Inquiry = { id, dateSubmitted, ...inq };

    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("inquiries")
        .insert({
          id,
          full_name: inq.fullName,
          email: inq.email,
          subject: inq.subject,
          message: inq.message,
          date_submitted: dateSubmitted,
          status: inq.status,
          user_id: inq.userId,
          is_anonymous: inq.isAnonymous
        })
        .select()
        .single();
      if (error) throw error;
      return mapInquiry(data);
    }

    dbInquiries.unshift(newInq);
    return newInq;
  },

  async respondInquiry(id: string, response: string): Promise<Inquiry | null> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("inquiries")
        .update({ response, status: "Responded" })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return mapInquiry(data);
    }

    const inq = dbInquiries.find(i => i.id === id);
    if (inq) {
      inq.status = "Responded";
      inq.response = response;
      return inq;
    }
    return null;
  },

  // Reminders
  async getReminders(): Promise<FollowUpReminder[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.from("reminders").select("*").order("due_date", { ascending: true });
      if (error) throw error;
      return (data || []).map(mapReminder);
    }
    return dbFollowUpReminders;
  },

  async createReminder(rem: Omit<FollowUpReminder, "id">): Promise<FollowUpReminder> {
    const id = `rem-${Math.floor(100000 + Math.random() * 900000)}`;
    const newRem: FollowUpReminder = { id, ...rem };

    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("reminders")
        .insert({
          id,
          client_id: rem.clientId,
          client_name: rem.clientName,
          concern: rem.concern,
          counselor_name: rem.counselorName,
          last_session_date: rem.lastSessionDate,
          due_date: rem.dueDate,
          priority_level: rem.priorityLevel,
          status: rem.status
        })
        .select()
        .single();
      if (error) throw error;
      return mapReminder(data);
    }

    dbFollowUpReminders.unshift(newRem);
    return newRem;
  },

  async completeReminder(id: string): Promise<FollowUpReminder | null> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.from("reminders").update({ status: "Completed" }).eq("id", id).select().single();
      if (error) throw error;
      return mapReminder(data);
    }

    const rem = dbFollowUpReminders.find(r => r.id === id);
    if (rem) {
      rem.status = "Completed";
      return rem;
    }
    return null;
  },

  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient.from("notifications").select("*").eq("user_id", userId).order("date", { ascending: false });
      if (error) throw error;
      return (data || []).map(mapNotification);
    }
    return dbNotifications.filter(n => n.userId === userId);
  },

  async createNotification(notif: Omit<Notification, "id" | "date">): Promise<Notification> {
    const id = `notif-${Math.floor(100000 + Math.random() * 900000)}`;
    const date = new Date().toISOString();
    const newNotif: Notification = { id, date, ...notif };

    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("notifications")
        .insert({
          id,
          user_id: notif.userId,
          title: notif.title,
          message: notif.message,
          type: notif.type,
          date,
          is_read: notif.isRead
        })
        .select()
        .single();
      if (error) throw error;
      return mapNotification(data);
    }

    dbNotifications.unshift(newNotif);
    return newNotif;
  },

  async readAllNotifications(userId: string): Promise<void> {
    if (isSupabaseConfigured && supabaseClient) {
      const { error } = await supabaseClient.from("notifications").update({ is_read: true }).eq("user_id", userId);
      if (error) throw error;
    } else {
      dbNotifications.forEach(n => {
        if (n.userId === userId) {
          n.isRead = true;
        }
      });
    }
  },

  async deleteNotification(id: string): Promise<void> {
    if (isSupabaseConfigured && supabaseClient) {
      const { error } = await supabaseClient.from("notifications").delete().eq("id", id);
      if (error) throw error;
    } else {
      dbNotifications = dbNotifications.filter(n => n.id !== id);
    }
  },

  async readNotification(id: string): Promise<void> {
    if (isSupabaseConfigured && supabaseClient) {
      const { error } = await supabaseClient.from("notifications").update({ is_read: true }).eq("id", id);
      if (error) throw error;
    } else {
      const n = dbNotifications.find(notif => notif.id === id);
      if (n) {
        n.isRead = true;
      }
    }
  },

  // Chat Messages (Fully Integrated with Supabase!)
  async getChatMessages(userId?: string): Promise<ServerChatMessage[]> {
    if (isSupabaseConfigured && supabaseClient) {
      let query = supabaseClient.from("chat_messages").select("*").order("timestamp", { ascending: true });
      if (userId) {
        query = query.eq("user_id", userId);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data || []).map(mapChatMessage);
    }
    if (userId) {
      return dbChatMessages.filter(m => m.userId === userId);
    }
    return dbChatMessages;
  },

  async createChatMessage(msg: Omit<ServerChatMessage, "id" | "timestamp">): Promise<ServerChatMessage> {
    const id = `msg-${Math.floor(100000 + Math.random() * 900000)}`;
    const timestamp = new Date().toISOString();
    const newMsg: ServerChatMessage = { id, timestamp, ...msg };

    if (isSupabaseConfigured && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("chat_messages")
        .insert({
          id,
          user_id: msg.userId,
          client_name: msg.clientName,
          sender: msg.sender,
          text: msg.text,
          timestamp: timestamp
        })
        .select()
        .single();
      if (error) throw error;
      return mapChatMessage(data);
    }

    dbChatMessages.push(newMsg);
    return newMsg;
  }
};
