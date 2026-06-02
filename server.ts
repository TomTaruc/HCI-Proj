import express from "express";
import path from "path";
import dns from "dns";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { db } from "./server-db";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Body parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize GoogleGenAI server-side safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  } catch (error) {
    console.error("Failed to initialize GoogleGenAI:", error);
  }
}

// -------------------------------------------------------------
// API ENDPOINTS (CENTRALIZED RELATIONAL ARCHITECTURE)
// -------------------------------------------------------------

// Helper to generate legacy ID compatibility
const generateId = (prefix: string) => `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

// --- Authentication & User Synchronization ---
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !email.trim() || !password || !password.trim()) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await db.findUserByEmail(email.trim());
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const verified = await db.verifyPassword(email.trim(), password);
    if (!verified) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    res.json({ user });
  } catch (err: any) {
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

app.post("/api/auth/register", async (req, res) => {
  const { fullName, email, phone, role, password } = req.body;
  if (!fullName || !fullName.trim() || !email || !email.trim() || !phone || !phone.trim() || !password || !password.trim()) {
    return res.status(400).json({ error: "All registration fields are required and cannot be blank" });
  }

  // Minimum length check on Full Name
  if (fullName.trim().length < 3) {
    return res.status(400).json({ error: "Full Name must be at least 3 characters" });
  }

  // Block XSS tags
  if (/<[a-z/][\s\S]*>/i.test(fullName)) {
    return res.status(400).json({ error: "Full Name cannot contain HTML tags or script elements" });
  }

  // Robust email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return res.status(400).json({ error: "Please enter a valid email address structure (e.g. user@domain.com)" });
  }

  // Validate strong password constraints
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters in length" });
  }
  if (!hasUppercase || !hasLowercase || !hasNumber) {
    return res.status(400).json({ error: "Password must contain at least one uppercase letter, one lowercase letter, and one number" });
  }

  try {
    const existing = await db.findUserByEmail(email.trim());
    if (existing) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    const profiles = await db.getProfiles();
    const phoneExisting = profiles.some(u => phone && u.phone.trim() === phone.trim());
    if (phoneExisting) {
      return res.status(400).json({ error: "An account with this phone number already exists" });
    }

    const createdUser = await db.createUser({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: role === "Admin" ? "Admin" : "User",
      isAnonymous: false
    }, password);

    res.status(201).json({ user: createdUser });
  } catch (err: any) {
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

// --- Counselors ---
app.get("/api/counselors", async (req, res) => {
  try {
    const list = await db.getCounselors();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Barangay Statistics (for Admin map stats) ---
app.get("/api/barangay-stats", async (req, res) => {
  try {
    const appts = await db.getAppointments();
    const profiles = await db.getProfiles();
    const totalClientsCount = profiles.filter(p => p.role === "User").length;
    const activeCasesCount = appts.filter(a => a.status === "Approved" || a.status === "Pending").length;

    // Group concern types from database to find the most common concern
    const concernCounts: Record<string, number> = {};
    appts.forEach(a => {
      const type = a.concernType || "Personal";
      concernCounts[type] = (concernCounts[type] || 0) + 1;
    });

    let commonConcern = "Mental Health";
    let maxCount = 0;
    Object.entries(concernCounts).forEach(([concern, count]) => {
      if (count > maxCount) {
        maxCount = count;
        commonConcern = concern;
      }
    });

    // Distribute actual users dynamically among barangays for realistic representation
    const distribution = [
      { name: "Brgy. Sta. Ana", factor: 0.4, concern: "Academic Stress" },
      { name: "Brgy. Dolores", factor: 0.3, concern: "Mental Health" },
      { name: "Brgy. San Isidro", factor: 0.2, concern: "Academic Performance" },
      { name: "Brgy. San Juan", factor: 0.1, concern: "Family Conflict" }
    ];

    const barangayCoverage = distribution.map(d => ({
      name: d.name,
      students: Math.max(1, Math.ceil(totalClientsCount * d.factor)),
      commonConcern: d.concern
    }));

    res.json({
      totalBarangays: 4,
      totalClients: totalClientsCount,
      commonConcern,
      activeCases: activeCasesCount,
      barangayCoverage
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Appointments ---
app.get("/api/appointments", async (req, res) => {
  const { userId, role } = req.query;
  try {
    if (role === "Admin") {
      const list = await db.getAppointments();
      return res.json(list);
    }
    if (userId) {
      const list = await db.getAppointmentsForUser(userId as string);
      return res.json(list);
    }
    const list = await db.getAppointments();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/appointments", async (req, res) => {
  const { userId, clientName, clientEmail, clientPhone, date, timeSlot, concernType, notes, isAnonymous } = req.body;

  if (!date || !timeSlot || !concernType) {
    return res.status(400).json({ error: "Date, time-slot, and type of concern are required" });
  }

  const todayStr = new Date().toISOString().split("T")[0];
  if (date < todayStr) {
    return res.status(400).json({ error: "The selected date is in the past. Please select a current or future date." });
  }

  try {
    // Prevent double booking at API layer
    const list = await db.getAppointments();
    const conflict = list.find(a => 
      a.date === date && 
      a.timeSlot === timeSlot && 
      (a.status === "Pending" || a.status === "Approved")
    );
    if (conflict) {
      return res.status(409).json({ error: "This time slot is no longer available. Please select another available schedule." });
    }

    const resolvedName = isAnonymous ? "Anonymous Mode" : (clientName || "Community Member");
    const newAppointment = await db.createAppointment({
      userId: userId || "anonymous-user",
      clientName: resolvedName,
      clientEmail: isAnonymous ? "" : (clientEmail || ""),
      clientPhone: isAnonymous ? "" : (clientPhone || ""),
      date,
      timeSlot,
      concernType,
      status: "Pending",
      priorityLevel: "Normal",
      notes: notes || "",
      isAnonymous: !!isAnonymous
    });

    // Notify user if defined
    if (userId && userId !== "anonymous-user") {
      await db.createNotification({
        userId,
        title: "Appointment Scheduled",
        message: `Your appointment request for ${concernType} on ${date} is pending review.`,
        type: "System",
        isRead: false
      });
    }

    res.status(201).json({ appointment: newAppointment });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/appointments/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status, priorityLevel, adminId, userId } = req.body;

  try {
    const list = await db.getAppointments();
    const appt = list.find(a => a.id === id);
    if (!appt) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    // Verify ownership if requested by user client
    if (userId && appt.userId !== userId) {
      return res.status(403).json({ error: "Access Denied: You do not own this appointment record." });
    }

    if (appt.status === "Completed") {
      return res.status(400).json({ error: "This appointment is marked as Completed and is immutable." });
    }

    const updated = await db.updateAppointmentStatus(id, status, priorityLevel, adminId);
    
    // Notification Dispatch logic
    if (status === "Approved" && appt.userId && appt.userId !== "anonymous-user") {
      await db.createNotification({
        userId: appt.userId,
        title: "Appointment Approved",
        message: `Your counseling arrangement on ${appt.date} at ${appt.timeSlot} has been APPROVED.`,
        type: "Approval",
        isRead: false
      });
    } else if (status === "Cancelled" && appt.userId && appt.userId !== "anonymous-user") {
      await db.createNotification({
        userId: appt.userId,
        title: "Appointment Cancelled",
        message: `An appointment slot on ${appt.date} has been Cancelled.`,
        type: "Cancellation",
        isRead: false
      });
    }

    res.json({ appointment: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/appointments/:id/reschedule", async (req, res) => {
  const { id } = req.params;
  const { date, timeSlot } = req.body;

  if (!date || !timeSlot) {
    return res.status(400).json({ error: "New date and time-slot are required" });
  }

  const todayStr = new Date().toISOString().split("T")[0];
  if (date < todayStr) {
    return res.status(400).json({ error: "Selected reschedule date is in the past. Please select dynamic current or future dates." });
  }

  try {
    const list = await db.getAppointments();
    const appt = list.find(a => a.id === id);
    if (!appt) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    // Verify ownership
    const { userId } = req.body;
    if (userId && appt.userId !== userId) {
      return res.status(403).json({ error: "Access Denied: You do not own this appointment record." });
    }

    if (appt.status === "Completed") {
      return res.status(400).json({ error: "This appointment is already marked as Completed and is immutable." });
    }

    // Prevent double booking at API layer
    const conflict = list.find(a => 
      a.id !== id && 
      a.date === date && 
      a.timeSlot === timeSlot && 
      (a.status === "Pending" || a.status === "Approved")
    );
    if (conflict) {
      return res.status(409).json({ error: "This time slot is no longer available. Please select another available schedule." });
    }

    const updated = await db.updateAppointmentReschedule(id, date, timeSlot);
    if (!updated) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    if (updated.userId && updated.userId !== "anonymous-user") {
      await db.createNotification({
        userId: updated.userId,
        title: "Appointment Rescheduled",
        message: `You updated your appointment slot to ${date} at ${timeSlot}. Awaiting review.`,
        type: "System",
        isRead: false
      });
    }

    res.json({ appointment: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Counseling Records ---
app.get("/api/records", async (req, res) => {
  try {
    const list = await db.getRecords();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/records", async (req, res) => {
  const { appointmentId, clientId, clientName, counselorName, counselingType, sessionDate, durationMinutes, sessionNotes, followUpRequired, followUpDate } = req.body;

  if (!clientName || !counselorName || !sessionDate || !sessionNotes) {
    return res.status(400).json({ error: "Missing required fields for documentation" });
  }

  if (!appointmentId) {
    return res.status(400).json({ error: "A valid Appointment Reference ID is required to document a counseling record." });
  }

  try {
    const appts = await db.getAppointments();
    const matchedAppt = appts.find(a => a.id === appointmentId);
    if (!matchedAppt) {
      return res.status(400).json({ error: "The provided Appointment reference does not exist in the database." });
    }

    // Enforce 1-to-1 mapping
    const allRecords = await db.getRecords();
    const existingRecord = allRecords.find(r => r.appointmentId === appointmentId);
    if (existingRecord) {
      return res.status(409).json({ error: "A counseling record has already been documented for this appointment reference." });
    }

    // Verify valid user exists
    const uId = clientId || matchedAppt.userId;
    const profiles = await db.getProfiles();
    const userExists = profiles.some(p => p.id === uId);
    if (!userExists) {
      return res.status(400).json({ error: "The specified resident client profile does not exist in the database." });
    }

    const rec = await db.createRecord({
      appointmentId,
      clientId: uId,
      clientName,
      counselorName,
      counselingType: counselingType || matchedAppt.concernType || "Personal Concern",
      sessionDate,
      durationMinutes: Number(durationMinutes) || 45,
      sessionNotes,
      followUpRequired: !!followUpRequired,
      followUpDate: followUpRequired ? followUpDate : undefined
    });

    if (followUpRequired && followUpDate) {
      await db.createReminder({
        clientId: clientId || "Walk-In",
        clientName,
        concern: `${counselingType} Counseling follow-up session`,
        counselorName,
        lastSessionDate: sessionDate,
        dueDate: followUpDate,
        priorityLevel: "High",
        status: "Pending"
      });
    }

    res.status(201).json({ record: rec });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Announcements ---
app.get("/api/announcements", async (req, res) => {
  try {
    const list = await db.getAnnouncements();
    const todayStr = new Date().toISOString().split("T")[0];
    const { role } = req.query;

    if (role === "Admin") {
      return res.json(list);
    }

    const activeAnnouncements = list.filter(ann => {
      if (!ann.expiryDate) return true;
      return ann.expiryDate >= todayStr;
    });

    res.json(activeAnnouncements);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/announcements", async (req, res) => {
  const { title, category, priorityLevel, description, expiryDate, adminName } = req.body;

  if (!title || !category || !description) {
    return res.status(400).json({ error: "Title, category, and description are required" });
  }

  try {
    const newAnn = await db.createAnnouncement({
      title,
      category,
      priorityLevel: priorityLevel || "Normal",
      description,
      expiryDate,
      adminName: adminName || "Guidance Personnel"
    });

    // Notify all active users relationally
    const users = await db.getProfiles();
    for (const u of users) {
      if (u.role === "User") {
        await db.createNotification({
          userId: u.id,
          title: "New Public Announcement",
          message: `New notice posted: "${title}" under the ${category} category.`,
          type: "Announcement",
          isRead: false
        });
      }
    }

    res.status(201).json({ announcement: newAnn });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/announcements/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.deleteAnnouncement(id);
    res.json({ success: true, message: "Announcement deleted" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Inquiries ---
app.get("/api/inquiries", async (req, res) => {
  try {
    const list = await db.getInquiries();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/inquiries", async (req, res) => {
  const { fullName, email, subject, message, isAnonymous, userId } = req.body;

  if (!subject || !message) {
    return res.status(400).json({ error: "Subject and message are required" });
  }

  try {
    const resolvedName = isAnonymous ? "Anonymous Mode" : (fullName || "Anonymous Citizen");
    const resolvedEmail = isAnonymous ? "" : (email || "");

    const newInq = await db.createInquiry({
      fullName: resolvedName,
      email: resolvedEmail,
      subject,
      message,
      status: "Pending",
      userId: userId || undefined,
      isAnonymous: !!isAnonymous
    });

    res.status(201).json({ inquiry: newInq });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/inquiries/:id/respond", async (req, res) => {
  const { id } = req.params;
  const { response } = req.body;

  if (!response) {
    return res.status(400).json({ error: "A response message is required" });
  }

  try {
    const inqObj = await db.respondInquiry(id, response);
    if (!inqObj) {
      return res.status(404).json({ error: "Inquiry not found" });
    }

    if (inqObj.userId) {
      await db.createNotification({
        userId: inqObj.userId,
        title: "Inquiry Response Received",
        message: `Our office left a feedback comment on your question: "${inqObj.subject}".`,
        type: "System",
        isRead: false
      });
    }

    res.json({ inquiry: inqObj });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Follow-Up Reminders ---
app.get("/api/reminders", async (req, res) => {
  try {
    const list = await db.getReminders();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/reminders", async (req, res) => {
  const { clientName, concern, counselorName, lastSessionDate, dueDate, priorityLevel } = req.body;

  if (!clientName || !concern || !dueDate) {
    return res.status(400).json({ error: "Client-name, core concern, and due date are required" });
  }

  try {
    const newRem = await db.createReminder({
      clientId: generateId("user-w"),
      clientName,
      concern,
      counselorName: counselorName || "Assigned Counselor",
      lastSessionDate: lastSessionDate || new Date().toISOString().split("T")[0],
      dueDate,
      priorityLevel: priorityLevel || "High",
      status: "Pending"
    });

    res.status(201).json({ reminder: newRem });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/reminders/:id/complete", async (req, res) => {
  const { id } = req.params;
  try {
    const rem = await db.completeReminder(id);
    if (!rem) return res.status(404).json({ error: "Follow-up reminder not found" });
    res.json({ reminder: rem });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Notifications ---
app.get("/api/notifications", async (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.json([]);
  }
  try {
    const notifs = await db.getNotifications(userId as string);
    res.json(notifs);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/notifications/read-all", async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });
  try {
    await db.readAllNotifications(userId);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/notifications/:id/read", async (req, res) => {
  const { id } = req.params;
  try {
    await db.readNotification(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/notifications/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.deleteNotification(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Admin Portal-Specific Extensible APIs ---
app.get("/api/admin/users", async (req, res) => {
  try {
    const list = await db.getProfiles();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/admin/users/:id/role", async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (role !== "Admin" && role !== "User") {
    return res.status(400).json({ error: "Invalid role specified" });
  }
  try {
    await db.updateProfileRole(id, role);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/admin/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.deleteProfile(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/analytics", async (req, res) => {
  try {
    const appts = await db.getAppointments();
    const records = await db.getRecords();
    const profiles = await db.getProfiles();
    
    // Process counts by category
    const categoryDistribution: Record<string, number> = {
      Academic: 0,
      Career: 0,
      Personal: 0,
      Family: 0,
      "Mental Health": 0
    };
    appts.forEach(a => {
      const cat = a.concernType || "Personal";
      if (categoryDistribution[cat] !== undefined) {
        categoryDistribution[cat]++;
      } else {
        categoryDistribution[cat] = 1;
      }
    });

    const statusCounts = {
      Pending: appts.filter(a => a.status === "Pending").length,
      Approved: appts.filter(a => a.status === "Approved").length,
      Completed: appts.filter(a => a.status === "Completed").length,
      Cancelled: appts.filter(a => a.status === "Cancelled").length
    };

    res.json({
      categoryDistribution,
      statusCounts,
      totalUsers: profiles.filter(p => p.role === "User").length,
      totalAdmins: profiles.filter(p => p.role === "Admin").length,
      totalAppointments: appts.length,
      totalRecords: records.length
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Confidential Chat Messages API ---
app.get("/api/chat/messages", async (req, res) => {
  const { userId } = req.query;
  try {
    const list = await db.getChatMessages(userId as string);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/chat/message", async (req, res) => {
  const { userId, clientName, sender, text } = req.body;
  if (!userId || !clientName || !sender || !text) {
    return res.status(400).json({ error: "Missing required chat parameters" });
  }
  try {
    const newMsg = await db.createChatMessage({ userId, clientName, sender, text });
    res.status(201).json(newMsg);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Gemini AI Assistant Chat Draft Suggester (For Counselor Admin) ---
app.post("/api/ai/suggest-chat-reply", async (req, res) => {
  const { message, userName } = req.body;
  
  const systemInstruction = "You are a professional guidance counselor. Provide a highly warm, professional, clinical, and empathetic suggestions response based on the client message. The tone should be caring, listening-oriented, supportive, and formal. Keep suggestions concise, under 3 sentences.";
  
  if (ai) {
    try {
      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Draft an empathetic counselor response to resident "${userName || "Resident"}" who wrote: "${message || "I feel highly anxious and pressured this week."}"`,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });
      const suggestion = result.text || "I hear your concern. Please know that you are in a safe and supportive space, and I am here of service to talk through any challenges you face.";
      return res.json({ suggestion });
    } catch (err: any) {
      console.error("Gemini failed during suggestion draft:", err);
    }
  }

  // Fallback suggestion
  const fallbacks = [
    `I understand you are carrying a lot of weight right now, and finding a balanced space to stand is absolutely valid. Let us tackle this step by step.`,
    `Your feelings are completely valid and normal. I am here of service to listen and help you navigate the academic or personal concerns on your mind.`,
    `Acknowledge yourself for taking the brave step to share this. This is a fully confidential and safe channel, and we are working on support for you.`
  ];
  const randomFallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];
  res.json({ suggestion: randomFallback });
});

// -------------------------------------------------------------
// VITE OR PRODUCTION MIDDLEWARE ADAPTER
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Enable Node.js direct name resolution as recommended for standard container environments
    try {
      if (dns && typeof dns.setDefaultResultOrder === "function") {
        dns.setDefaultResultOrder("ipv4first");
      }
    } catch (dnsErr) {
      console.warn("DNS setDefaultResultOrder not supported or failed:", dnsErr);
    }
    
    console.log("Starting Web app in DEVELOPMENT mode with dynamic Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    
    app.use(vite.middlewares);
  } else {
    console.log("Serving Web app in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TheraPath Server initialized successfully on port ${PORT}`);
  });
}

startServer();
