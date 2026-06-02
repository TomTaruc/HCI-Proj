import React, { useState, useEffect } from "react";
import { 
  User, 
  Appointment, 
  Notification, 
  Announcement, 
  CounselingType 
} from "../types";
import { 
  LayoutDashboard, 
  CalendarDays, 
  FolderClock, 
  BellRing, 
  Megaphone, 
  MessageSquareHeart, 
  CalendarRange, 
  ChevronLeft,
  ChevronRight,
  LogOut, 
  PhoneCall, 
  PlusCircle, 
  Search, 
  AlertCircle, 
  Check, 
  Trash2, 
  X,
  HelpCircle,
  Clock,
  Sparkles
} from "lucide-react";

interface UserPortalProps {
  user: User;
  onLogout: () => void;
}

export default function UserPortal({ user, onLogout }: UserPortalProps) {
  const [activePortalTab, setActivePortalTab] = useState<string>("dashboard");
  
  // Dynamic User States
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [counselors, setCounselors] = useState<any[]>([]);

  // Booking Form State
  const [bookName, setBookName] = useState(user.fullName);
  const [bookEmail, setBookEmail] = useState(user.email);
  const [bookPhone, setBookPhone] = useState(user.phone);
  const [bookDate, setBookDate] = useState("");
  const [bookConcern, setBookConcern] = useState<CounselingType>("Academic");
  const [bookTimeSlot, setBookTimeSlot] = useState("");
  const [bookNotes, setBookNotes] = useState("");
  const [bookAnonymously, setBookAnonymously] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [isBooking, setIsBooking] = useState(false);

  // Rescheduling Modal State
  const [reschedulingAppt, setReschedulingAppt] = useState<Appointment | null>(null);
  const [reschedDate, setReschedDate] = useState("");
  const [reschedTimeSlot, setReschedTimeSlot] = useState("");
  const [reschedSuccess, setReschedSuccess] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);

  // Counseling Chat State (Empathy Space)
  const [activeCounselor, setActiveCounselor] = useState("Admin");
  const [chatSubject, setChatSubject] = useState("Confidential Consultation");
  const [chatMessageInput, setChatMessageInput] = useState("");
  const [chatLogs, setChatLogs] = useState<any[]>([]);
  const [isAiReplying, setIsAiReplying] = useState(false);
  const [cancelSuccessMessage, setCancelSuccessMessage] = useState("");

  // User Portal Calendar States
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(null);

  // Calendar render helpers
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const handlePrevMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1));
    setSelectedCalendarDay(null);
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1));
    setSelectedCalendarDay(null);
  };

  const daysInMonth = getDaysInMonth(calendarDate);
  const firstDayIndex = getFirstDayOfMonth(calendarDate);
  const monthName = calendarDate.toLocaleString("default", { month: "long" });

  const getAppointmentsForDate = (day: number) => {
    const dateStr = `${calendarDate.getFullYear()}-${String(calendarDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return appointments.filter(a => a.date === dateStr);
  };

  // Search/Filters
  const [apptSearch, setApptSearch] = useState("");
  const [apptFilter, setApptFilter] = useState<string>("All");
  const [notifFilter, setNotifFilter] = useState<string>("All");
  const [annFilter, setAnnFilter] = useState<string>("All");

  // Load User Data
  const loadUserData = () => {
    if (!user || !user.id) {
      console.warn("Skipping loadUserData because user or user.id is undefined");
      return;
    }
    // Fetch Appointments for this specific User
    fetch(`/api/appointments?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setAppointments(data))
      .catch((err) => console.error("Error fetching user appointments:", err));

    // Fetch Notifications for this specific User
    fetch(`/api/notifications?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => setNotifications(data))
      .catch((err) => console.error("Error fetching user notifications:", err));

    // Fetch Announcements
    fetch("/api/announcements")
      .then((res) => res.json())
      .then((data) => setAnnouncements(data))
      .catch((err) => console.error("Error fetching announcements:", err));

    // Fetch Counselors list
    fetch("/api/counselors")
      .then((res) => res.json())
      .then((data) => setCounselors(data))
      .catch((err) => console.error("Error fetching counselors:", err));

    // Fetch Confidential Chat logs
    fetch(`/api/chat/messages?userId=${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.length > 0) {
          const formatted = data.map((m: any) => ({
            id: m.id,
            sender: m.sender,
            text: m.text,
            timestamp: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setChatLogs(formatted);
        } else {
          setChatLogs([]);
        }
      })
      .catch((err) => console.error("Error fetching chat messages:", err));
  };

  useEffect(() => {
    loadUserData();
    // Poll data every 8 seconds for real-time reactivity mockup
    const interval = setInterval(loadUserData, 8000);
    return () => clearInterval(interval);
  }, [user.id]);

  // Handle Book Anonymously Toggles
  useEffect(() => {
    if (bookAnonymously) {
      setBookName("Anonymous Mode");
      setBookEmail("");
      setBookPhone("");
    } else {
      setBookName(user.fullName);
      setBookEmail(user.email);
      setBookPhone(user.phone);
    }
  }, [bookAnonymously]);

  // Handle Booking form submits
  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError("");
    setBookingSuccess(false);

    if (!bookDate) {
      setBookingError("Please pick a preferred counseling date.");
      return;
    }
    if (!bookTimeSlot) {
      setBookingError("Please select an available time-slot.");
      return;
    }

    // Frontend double booking check
    const isConflict = appointments.some(a => 
      a.date === bookDate && 
      a.timeSlot === bookTimeSlot && 
      (a.status === "Pending" || a.status === "Approved")
    );
    if (isConflict) {
      setBookingError("This time slot is no longer available. Please select another available schedule.");
      return;
    }

    setIsBooking(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          clientName: bookName,
          clientEmail: bookEmail,
          clientPhone: bookPhone,
          date: bookDate,
          timeSlot: bookTimeSlot,
          concernType: bookConcern,
          notes: bookNotes,
          isAnonymous: bookAnonymously
        })
      });

      const data = await response.json();
      if (!response.ok) {
        setBookingError(data.error || "Failed to schedule appointment.");
      } else {
        setBookingSuccess(true);
        setBookNotes("");
        setBookTimeSlot("");
        setBookAnonymously(false);
        // Refresh local items
        loadUserData();
        // Redirect back to Dashboard tab after 2 seconds
        setTimeout(() => {
          setActivePortalTab("dashboard");
          setBookingSuccess(false);
        }, 1500);
      }
    } catch (err) {
      setBookingError("Network connection error. A backend server failure occurred.");
    } finally {
      setIsBooking(false);
    }
  };

  // Reschedule Appointment Trigger
  const handleRescheduleSubmit = async () => {
    if (!reschedulingAppt || !reschedDate || !reschedTimeSlot) return;

    // Frontend reschedule double booking check
    const isConflict = appointments.some(a => 
      a.id !== reschedulingAppt.id &&
      a.date === reschedDate && 
      a.timeSlot === reschedTimeSlot && 
      (a.status === "Pending" || a.status === "Approved")
    );
    if (isConflict) {
      alert("This time slot is no longer available. Please select another available schedule.");
      return;
    }

    setIsRescheduling(true);
    try {
      const response = await fetch(`/api/appointments/${reschedulingAppt.id}/reschedule`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: reschedDate,
          timeSlot: reschedTimeSlot,
          userId: user.id
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        alert(errData.error || "Failed to reschedule slot.");
      } else {
        setReschedSuccess(true);
        loadUserData();
        setTimeout(() => {
          setReschedulingAppt(null);
          setReschedSuccess(false);
          setReschedDate("");
          setReschedTimeSlot("");
        }, 1205);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRescheduling(false);
    }
  };

  // Cancel Appointment Status Trigger
  const handleCancelAppointment = async (apptId: string) => {
    if (!confirm("Are you sure you want to cancel this scheduled appointment?")) return;

    try {
      const res = await fetch(`/api/appointments/${apptId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Cancelled", userId: user.id })
      });
      if (res.ok) {
        setCancelSuccessMessage("Appointment cancelled successfully.");
        loadUserData();
        setTimeout(() => {
          setCancelSuccessMessage("");
        }, 4000);
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to cancel appointment.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/notifications/read-all", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id })
      });
      if (res.ok) {
        loadUserData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark single as read
  const handleMarkSingleRead = async (notifId: string) => {
    try {
      const res = await fetch(`/api/notifications/${notifId}/read`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) {
        loadUserData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete notification
  const handleDeleteNotif = async (notifId: string) => {
    try {
      await fetch(`/api/notifications/${notifId}`, { method: "DELETE" });
      loadUserData();
    } catch (err) {
      console.error(err);
    }
  };

  // Chat Counselor (Dynamic, bidirectional with Counselor Admins in persistent store)
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessageInput.trim()) return;

    const rawMsg = {
      userId: user.id,
      clientName: user.fullName,
      sender: "User" as const,
      text: chatMessageInput
    };

    setChatMessageInput("");

    try {
      const response = await fetch("/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rawMsg)
      });
      if (response.ok) {
        // Refresh chat messages
        loadUserData();
      }
    } catch (err) {
      console.error("Chat message submission failed:", err);
    }
  };

  // -------------------------------------------------------------
  // Data Computations for Dashboard KPI Cards
  // -------------------------------------------------------------
  const totalCount = appointments.length;
  const pendingCount = appointments.filter(a => a.status === "Pending").length;
  const approvedCount = appointments.filter(a => a.status === "Approved").length;
  const completedCount = appointments.filter(a => a.status === "Completed").length;
  const upcomingAppointments = appointments.filter(a => a.status === "Approved");

  const unreadNotifs = notifications.filter(n => !n.isRead).length;

  const filteredAppts = appointments.filter((a) => {
    const term = apptSearch.toLowerCase();
    const matchesSearch = 
      a.id.toLowerCase().includes(term) ||
      a.concernType.toLowerCase().includes(term) ||
      (a.notes || "").toLowerCase().includes(term);
    
    if (apptFilter === "All") return matchesSearch;
    return matchesSearch && a.status === apptFilter;
  });

  const filteredReminders = notifications; // Notifications serve as system logs

  // Time Slots Baseline
  const timeSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-100 font-sans">
      
      {/* LEFT PORTAL SIDEBAR NAVIGATION PANEL */}
      <aside className="w-full lg:w-72 bg-[#FFFFFF] text-[#1F2937] shrink-0 flex flex-col justify-between border-r border-[#E6EAE8] p-6 lg:min-h-screen">
        <div>
          {/* User Active Account Card block */}
          <div className="flex items-center gap-3 bg-[#F3F7F5] p-4 rounded-xl mb-8 border border-[#E6EAE8]">
            <div className="w-10 h-10 bg-[#1E7A5A] rounded-full flex items-center justify-center font-bold text-white text-base">
              {user.fullName.substring(0,2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-bold text-[#1F2937] truncate">{user.fullName}</h4>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#DFF3E9] text-[#1E7A5A] font-bold inline-block">
                Resident Portal
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            <button
              onClick={() => setActivePortalTab("dashboard")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors cursor-pointer ${activePortalTab === "dashboard" ? "bg-[#DFF3E9] text-[#1E7A5A] font-bold" : "hover:bg-[#F3F7F5] text-slate-500 hover:text-[#1E7A5A]"}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActivePortalTab("book")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors cursor-pointer ${activePortalTab === "book" ? "bg-[#DFF3E9] text-[#1E7A5A] font-bold" : "hover:bg-[#F3F7F5] text-slate-500 hover:text-[#1E7A5A]"}`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>

            <button
              onClick={() => setActivePortalTab("appointments")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors cursor-pointer ${activePortalTab === "appointments" ? "bg-[#DFF3E9] text-[#1E7A5A] font-bold" : "hover:bg-[#F3F7F5] text-slate-500 hover:text-[#1E7A5A]"}`}
            >
              <FolderClock className="w-4 h-4" />
              <span>My Appointments</span>
              {appointments.length > 0 && (
                <span className="ml-auto bg-[#1E7A5A] text-white text-xs px-2 py-0.5 rounded-full font-mono font-bold">
                  {appointments.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActivePortalTab("notifications")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors cursor-pointer ${activePortalTab === "notifications" ? "bg-[#DFF3E9] text-[#1E7A5A] font-bold" : "hover:bg-[#F3F7F5] text-slate-500 hover:text-[#1E7A5A]"}`}
            >
              <BellRing className="w-4 h-4" />
              <span>Notifications</span>
              {unreadNotifs > 0 && (
                <span className="ml-auto bg-rose-600 text-white text-xs px-2 py-0.5 rounded-full font-mono font-bold animate-pulse">
                  {unreadNotifs}
                </span>
              )}
            </button>

            <button
              onClick={() => setActivePortalTab("announcements")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors cursor-pointer ${activePortalTab === "announcements" ? "bg-[#DFF3E9] text-[#1E7A5A] font-bold" : "hover:bg-[#F3F7F5] text-slate-500 hover:text-[#1E7A5A]"}`}
            >
              <Megaphone className="w-4 h-4" />
              <span>Announcements</span>
            </button>

            <button
              onClick={() => setActivePortalTab("calendar")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors cursor-pointer ${activePortalTab === "calendar" ? "bg-[#DFF3E9] text-[#1E7A5A] font-bold" : "hover:bg-[#F3F7F5] text-slate-500 hover:text-[#1E7A5A]"}`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>Calendar View</span>
            </button>

            <button
              onClick={() => setActivePortalTab("chat")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors cursor-pointer ${activePortalTab === "chat" ? "bg-[#DFF3E9] text-[#1E7A5A] font-bold" : "hover:bg-[#F3F7F5] text-slate-500 hover:text-[#1E7A5A]"}`}
            >
              <MessageSquareHeart className="w-4 h-4" />
              <span>Confidential Chat</span>
            </button>
          </nav>
        </div>

        {/* Logout Control */}
        <div className="pt-6 border-t border-[#E6EAE8] mt-8">
          <button
            id="user-logout"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 font-bold text-rose-500" />
            <span>Logout Session</span>
          </button>
        </div>
      </aside>

      {/* PORTAL MAIN WORKING WORKSPACE */}
      <main className="flex-grow p-4 sm:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        
        {/* ========================================================= */}
        {/* PORTAL VIEW 1: USER DASHBOARD OVERVIEW                    */}
        {/* ========================================================= */}
        {activePortalTab === "dashboard" && (
          <div className="space-y-8 animate-fade-in text-slate-800">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Welcome back, {user.fullName}!
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Here's a brief snapshot log representing your counseling activity.
              </p>
            </div>

            {/* Total Indicator KPI metrics cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border p-5 rounded-2xl shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-mono text-slate-400">Total Appointments</span>
                  <h3 className="text-2xl font-bold font-mono text-slate-900 mt-1">{totalCount}</h3>
                </div>
                <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
                  <CalendarRange className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border p-5 rounded-2xl shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-mono text-slate-400">Approved / Confirmed</span>
                  <h3 className="text-2xl font-bold font-mono text-emerald-700 mt-1">{approvedCount}</h3>
                </div>
                <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
                  <Check className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border p-5 rounded-2xl shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-mono text-slate-400">Awaiting Pending</span>
                  <h3 className="text-2xl font-bold font-mono text-amber-600 mt-1">{pendingCount}</h3>
                </div>
                <div className="p-2 bg-amber-50 text-amber-700 rounded-lg">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white border p-5 rounded-2xl shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-mono text-slate-400">Completed Sessions</span>
                  <h3 className="text-2xl font-bold font-mono text-purple-700 mt-1">{completedCount}</h3>
                </div>
                <div className="p-2 bg-purple-50 text-purple-700 rounded-lg">
                  <FolderClock className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Main grid panels split */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Upcoming Appointments */}
              <div className="bg-white border p-6 rounded-2xl lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-lg text-slate-990">
                    Upcoming Appointments
                  </h3>
                  <button
                    onClick={() => setActivePortalTab("book")}
                    className="text-xs text-emerald-700 font-semibold hover:underline cursor-pointer"
                  >
                    Book New
                  </button>
                </div>

                {upcomingAppointments.length === 0 ? (
                  <div className="border border-dashed p-10 text-center rounded-xl text-slate-450 text-sm">
                    <CalendarRange className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <span>No confirmed sessions scheduled yet. Use Book to reserve a slot.</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingAppointments.map((appt) => (
                      <div key={appt.id} className="border p-4 rounded-xl flex items-center justify-between gap-4">
                        <div>
                          <span className="text-xs font-semibold text-emerald-800 px-2 py-0.5 rounded bg-emerald-50">
                            {appt.concernType} Counseling
                          </span>
                          <h4 className="font-bold text-slate-900 mt-1.5 text-sm">
                            {new Date(appt.date).toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </h4>
                          <span className="text-slate-400 text-xs flex items-center gap-1.5 mt-1 font-mono">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{appt.timeSlot}</span>
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 py-0.5 px-2.5 rounded-full font-bold uppercase tracking-wider">
                            confirmed
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recent Activities list chronologue */}
                <div className="mt-8 pt-6 border-t">
                  <h3 className="font-display font-bold text-base text-slate-900 mb-4">
                    Recent Activity History
                  </h3>
                  <div className="space-y-4">
                    {notifications.slice(0, 3).map((notif) => (
                      <div key={notif.id} className="flex gap-3 text-xs leading-relaxed">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0" />
                        <div>
                          <p className="text-slate-600">
                            <span className="font-semibold text-slate-800">{notif.title}</span>: {notif.message}
                          </p>
                          <span className="text-slate-400 text-[10px] block mt-0.5 font-mono">
                            {new Date(notif.date).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Quick actions / counseling hotlines */}
              <div className="space-y-6">
                <div className="bg-white border p-6 rounded-2xl">
                  <h3 className="font-display font-bold text-slate-900 text-base mb-4">
                    Quick Actions
                  </h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setActivePortalTab("book")}
                      className="w-full bg-slate-900 hover:bg-slate-850 text-white font-medium py-2.5 rounded-lg text-xs transition-colors cursor-pointer text-center"
                    >
                      Book Counseling Session
                    </button>
                    <button
                      onClick={() => setActivePortalTab("appointments")}
                      className="w-full border hover:bg-slate-50 text-slate-700 font-medium py-2.5 rounded-lg text-xs transition-colors cursor-pointer text-center"
                    >
                      View All Scheduled Slots
                    </button>
                  </div>
                </div>

                <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl">
                  <h4 className="font-bold text-rose-900 text-sm flex items-center gap-1.5 mb-2">
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
                    <span>Need Immediate Help?</span>
                  </h4>
                  <p className="text-rose-700 text-xs leading-relaxed mb-4">
                    Our local emergency team handles crisis coordinates around the clock. Safe, private, and fully supportive consultation.
                  </p>
                  <a
                    href="tel:5551234567"
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white text-center font-bold text-xs uppercase py-2.5 rounded-lg block font-mono cursor-pointer"
                  >
                    📞 Call Hotline: (555) 123-4567
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PORTAL VIEW 2: BOOK APPOINTMENT                           */}
        {/* ========================================================= */}
        {activePortalTab === "book" && (
          <div className="max-w-3xl mx-auto bg-white border p-6 sm:p-8 rounded-2xl animate-fade-in text-slate-850">
            <div className="mb-6 flex justify-between items-start gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  Book a Counseling Session
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Fill in your required counseling coordinates below. Selecting 'Book Anonymously' clears your identity.
                </p>
              </div>

              {/* Booking Anonymously option */}
              <label className="flex items-center gap-2 bg-slate-100 hover:bg-slate-150 p-2.5 rounded-xl cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-emerald-600 border-slate-350 focus:ring-emerald-500 rounded"
                  checked={bookAnonymously}
                  onChange={(e) => setBookAnonymously(e.target.checked)}
                />
                <span className="text-xs font-bold text-slate-700">Book Anonymously</span>
              </label>
            </div>

            {bookingSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl flex items-center gap-3 mb-6 animate-scale-up">
                <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                <p className="text-xs font-semibold">Appointment scheduled successfully. Storing record and alerting counselors...</p>
              </div>
            )}

            {bookingError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl mb-6">
                <p className="text-xs font-semibold">{bookingError}</p>
              </div>
            )}

            <form onSubmit={handleBooking} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    disabled={bookAnonymously}
                    className="w-full border rounded-lg p-2.5 text-sm bg-slate-50 disabled:text-slate-400 disabled:bg-slate-100"
                    value={bookName}
                    onChange={(e) => setBookName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    disabled={bookAnonymously}
                    className="w-full border rounded-lg p-2.5 text-sm bg-slate-50 disabled:text-slate-400 disabled:bg-slate-100"
                    value={bookEmail}
                    onChange={(e) => setBookEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    disabled={bookAnonymously}
                    className="w-full border rounded-lg p-2.5 text-sm bg-slate-50 disabled:text-slate-400 disabled:bg-slate-100"
                    value={bookPhone}
                    onChange={(e) => setBookPhone(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                    Counseling Focus Type
                  </label>
                  <select
                    className="w-full border rounded-lg p-2.5 text-sm"
                    value={bookConcern}
                    onChange={(e) => setBookConcern(e.target.value as CounselingType)}
                  >
                    <option value="Academic">Academic Counseling</option>
                    <option value="Family">Family Support</option>
                    <option value="Mental Health">Mental Health Improvement</option>
                    <option value="Personal Concern">Personal Counseling Balance</option>
                    <option value="Career">Career & Placement mapping</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Preferred Session Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full border rounded-lg p-2.5 text-sm"
                  value={bookDate}
                  onChange={(e) => setBookDate(e.target.value)}
                />
              </div>

              {/* Time slots baseline selector grid */}
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">
                  Select Preferred Available Time Slot
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {timeSlots.map((ts) => (
                    <button
                      key={ts}
                      type="button"
                      onClick={() => setBookTimeSlot(ts)}
                      className={`py-2 text-xs font-mono font-bold rounded-lg border cursor-pointer transition-all text-center ${bookTimeSlot === ts ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-700 hover:bg-slate-55 border-slate-200"}`}
                    >
                      {ts}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                  Additional Notes / Brief Concerns (Optional)
                </label>
                <textarea
                  rows={3}
                  className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                  placeholder="Describe your goals, issues, or topics briefly..."
                  value={bookNotes}
                  onChange={(e) => setBookNotes(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isBooking}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isBooking ? "Scheduling Slot..." : "Confirm Appointment"}
              </button>
            </form>

            {/* Bottom: Important Information instructions list (fr-05 layout) */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-emerald-600" />
                <span>Important Appointment Information</span>
              </h4>
              <ul className="list-disc pl-5 text-slate-500 text-xs space-y-1.5">
                <li>Arrive at least 15 minutes before your scheduled slot.</li>
                <li>Ensure stable internet coordinates if conducting consults via remote channel.</li>
                <li>Should you require rescheduling, process it at least 24 hours in advance.</li>
                <li>All sessions remain 100% confidential under ethical code bounds.</li>
              </ul>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PORTAL VIEW 3: MY APPOINTMENTS LISTING & RESCHEDULE       */}
        {/* ========================================================= */}
        {activePortalTab === "appointments" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  Track Appointments
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Manage, reschedule, or cancel your booked guidance counselor sessions.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative w-full sm:w-64">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    className="w-full border rounded-lg pl-9 pr-4 py-2 text-sm bg-white"
                    placeholder="Search sessions..."
                    value={apptSearch}
                    onChange={(e) => setApptSearch(e.target.value)}
                  />
                </div>

                <div className="flex gap-1">
                  {["All", "Pending", "Approved", "Completed", "Cancelled"].map((item) => (
                    <button
                      key={item}
                      onClick={() => setApptFilter(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${apptFilter === item ? "bg-emerald-600 text-white" : "bg-white border text-slate-650 hover:bg-slate-50"}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {cancelSuccessMessage && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-850 p-4 rounded-xl flex items-center gap-3 animate-fade-in shadow-xs">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <p className="text-xs font-semibold">{cancelSuccessMessage}</p>
              </div>
            )}

            {/* List appointments */}
            {filteredAppts.length === 0 ? (
              <div className="bg-white border p-12 text-center rounded-2xl">
                <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-bold text-slate-700 text-lg mb-1">No Appointments Found</h3>
                <p className="text-slate-500 text-sm">Create a new booking or change active search filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredAppts.map((appt) => (
                  <div key={appt.id} className="bg-white border p-6 rounded-2xl shadow-xs relative flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-4 mb-3">
                        <span className="text-[10px] uppercase tracking-wider font-mono bg-slate-100 text-slate-600 py-0.5 px-2.5 rounded font-bold">
                          {appt.id}
                        </span>
                        
                        {/* Status Badge styles */}
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${appt.status === "Approved" ? "bg-emerald-100 text-emerald-800" : appt.status === "Pending" ? "bg-amber-100 text-amber-800" : appt.status === "Completed" ? "bg-purple-100 text-purple-800" : "bg-rose-100 text-rose-800"}`}>
                          {appt.status}
                        </span>
                      </div>

                      <h3 className="font-bold font-display text-slate-900 text-lg mb-1">
                        {appt.concernType} Counseling
                      </h3>
                      <p className="text-slate-400 text-xs flex items-center gap-1.5 mt-1 font-mono">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{appt.date} • {appt.timeSlot}</span>
                      </p>

                      {appt.isAnonymous && (
                        <p className="text-emerald-700 font-bold text-[10px] uppercase mt-2">
                          🕶️ Booked Anonymously
                        </p>
                      )}

                      {appt.notes && (
                        <div className="bg-slate-50 p-3 rounded-lg text-xs italic text-slate-500 mt-4 leading-relaxed">
                          "{appt.notes}"
                        </div>
                      )}
                    </div>

                    {/* Reschedule/Cancel controls */}
                    {(appt.status === "Pending" || appt.status === "Approved") && (
                      <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-100 justify-end">
                        <button
                          onClick={() => {
                            setReschedulingAppt(appt);
                            setReschedDate(appt.date);
                            setReschedTimeSlot(appt.timeSlot);
                          }}
                          className="border text-slate-700 font-semibold px-4 py-1.5 rounded-lg text-xs hover:bg-slate-50 cursor-pointer"
                        >
                          Modify / Reschedule
                        </button>
                        <button
                          onClick={() => handleCancelAppointment(appt.id)}
                          className="bg-rose-50 text-rose-700 font-semibold px-4 py-1.5 rounded-lg text-xs hover:bg-rose-100 cursor-pointer"
                        >
                          Cancel Appointment
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Custom Rescheduling Dialogue Popup */}
            {reschedulingAppt && (
              <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border relative animate-scale-up text-slate-800">
                  <button
                    onClick={() => setReschedulingAppt(null)}
                    className="absolute top-4 right-4 text-slate-450 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <h3 className="font-display font-bold text-slate-950 text-xl mb-4">
                    Reschedule Appointment Slot
                  </h3>

                  {reschedSuccess ? (
                    <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl text-center">
                      <p className="text-xs font-semibold">Rescheudled successfully! Updating charts...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                          Select New Date
                        </label>
                        <input
                          type="date"
                          min={new Date().toISOString().split("T")[0]}
                          className="w-full border rounded-lg p-2.5 text-sm bg-white"
                          value={reschedDate}
                          onChange={(e) => setReschedDate(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-2">
                          Select New Time Slot
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {timeSlots.map((ts) => (
                            <button
                              key={ts}
                              onClick={() => setReschedTimeSlot(ts)}
                              className={`py-2 text-xs font-mono rounded-lg border cursor-pointer transition-all ${reschedTimeSlot === ts ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-700 hover:bg-slate-50"}`}
                            >
                              {ts}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={handleRescheduleSubmit}
                        disabled={isRescheduling}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-lg text-sm cursor-pointer disabled:opacity-50"
                      >
                        {isRescheduling ? "Updating Slot..." : "Confirm Re-scheduling"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* PORTAL VIEW 4: NOTIFICATIONS LIST                          */}
        {/* ========================================================= */}
        {activePortalTab === "notifications" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  Inbox Notifications
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Read status revisions, alerts, or emergency counseling announcements from staff.
                </p>
              </div>

              {unreadNotifs > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Mark All as Read
                </button>
              )}
            </div>

            {/* List entries */}
            {notifications.length === 0 ? (
              <div className="bg-white border p-12 text-center rounded-2xl">
                <BellRing className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <h3 className="font-bold text-slate-700 text-lg mb-1">Your Inbox is Empty</h3>
                <p className="text-slate-500 text-xs">You'll see real-time triggers here when counselors audit appointments.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`bg-white border p-5 rounded-2xl shadow-xs relative flex items-center justify-between gap-4 transition-all ${!n.isRead ? "border-l-4 border-l-emerald-500" : ""}`}
                  >
                    <div className="flex gap-3">
                      <div className={`p-2.5 rounded-lg shrink-0 mt-0.5 ${!n.isRead ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                        <BellRing className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                          <span>{n.title}</span>
                          {!n.isRead && (
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block shrink-0" />
                          )}
                        </h4>
                        <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{n.message}</p>
                        <span className="text-slate-400 text-[10px] block mt-1 font-mono">
                          {new Date(n.date).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1">
                      {!n.isRead && (
                        <button
                          onClick={() => handleMarkSingleRead(n.id)}
                          className="p-1 px-2 hover:bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteNotif(n.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* PORTAL VIEW 5: ANNOUNCEMENTS BOARD                         */}
        {/* ========================================================= */}
        {activePortalTab === "announcements" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  Guidance Office Board Notices
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Browse list announcements categorized with real-time feedback.
                </p>
              </div>

              <div className="flex gap-2">
                {["All", "Schedule", "Event", "Career", "Service"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setAnnFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${annFilter === cat ? "bg-emerald-600 text-white" : "bg-white border text-slate-650 hover:bg-slate-50"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Render announcements board list - Dense 3-column grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {announcements
                .filter(a => annFilter === "All" || a.category === annFilter)
                .map((a) => (
                  <div key={a.id} className="bg-white border rounded-lg p-4 shadow-2xs hover:shadow-xs hover:border-slate-350 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center gap-2 mb-2">
                        <span className="text-[10px] bg-teal-50 text-teal-800 py-0.5 px-2 rounded font-bold border border-teal-100">
                          {a.category} Bulletin
                        </span>
                        {a.priorityLevel === "High" && (
                          <span className="text-[9px] font-bold bg-rose-50 text-rose-700 py-0.5 px-1.5 rounded uppercase font-mono tracking-wider">
                            High Priority
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 leading-snug">{a.title}</h3>
                      <p className="text-slate-600 text-xs leading-relaxed mt-2 line-clamp-4" title={a.description}>{a.description}</p>
                    </div>

                    <div className="border-t border-slate-100 pt-2.5 mt-4 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                      <span className="truncate max-w-[120px]">Staff: {a.adminName}</span>
                      <span>{new Date(a.datePosted).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PORTAL VIEW 6: CALENDAR VIEW                              */}
        {/* ========================================================= */}
        {activePortalTab === "calendar" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  Monthly Counseling Schedule Calendar
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Interactive dashboard displaying your counseling appointments in real-time. Hover or click a date to view session summaries.
                </p>
              </div>

              {/* Month navigation tools */}
              <div className="flex items-center gap-2 bg-white border p-1 rounded-xl shadow-2xs self-start">
                <button 
                  onClick={handlePrevMonth}
                  className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-bold px-3 text-slate-800 font-mono">
                  {monthName} {calendarDate.getFullYear()}
                </span>
                <button 
                  onClick={handleNextMonth}
                  className="p-2 hover:bg-slate-50 rounded-lg text-slate-500 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Calendar grid layout split-pane */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Calendar Grid Box */}
              <div className="lg:col-span-2 bg-white border rounded-2xl p-6 shadow-xs">
                
                {/* Week Day Titles */}
                <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 mb-4 font-mono">
                  <span>SUN</span>
                  <span>MON</span>
                  <span>TUE</span>
                  <span>WED</span>
                  <span>THU</span>
                  <span>FRI</span>
                  <span>SAT</span>
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-2">
                  {/* Preceding blank alignment */}
                  {Array.from({ length: firstDayIndex }).map((_, i) => (
                    <div key={`blank-${i}`} className="h-16 bg-slate-50/50 rounded-xl" />
                  ))}

                  {/* Day entries mapping */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dayAppointments = getAppointmentsForDate(day);
                    const isSelected = selectedCalendarDay === day;

                    return (
                      <button
                        key={`day-${day}`}
                        onClick={() => setSelectedCalendarDay(day)}
                        className={`h-16 border rounded-xl p-1.5 text-left flex flex-col justify-between transition-all cursor-pointer relative group
                          ${isSelected ? "bg-emerald-50 border-emerald-500" : "bg-white hover:border-slate-350"}
                        `}
                      >
                        <span className={`text-xs font-extrabold font-mono leading-none ${isSelected ? "text-emerald-700" : "text-slate-800"}`}>
                          {day}
                        </span>

                        {dayAppointments.length > 0 && (
                          <div className="w-full">
                            {/* Visual event tag lines */}
                            <div className={`h-1 w-full rounded-full mt-1 ${
                              dayAppointments.some(a => a.status === "Approved") ? "bg-emerald-600" : "bg-amber-500"
                            }`} />
                            <span className={`text-[8.5px] font-mono font-bold block mt-0.5 truncate ${
                              dayAppointments.some(a => a.status === "Approved") ? "text-emerald-800" : "text-amber-800"
                            }`}>
                              {dayAppointments.length} Appt{dayAppointments.length > 1 ? "s" : ""}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Chart descriptive legends card section */}
                <div className="border-t border-slate-100 mt-6 pt-4 flex items-center gap-6 justify-center text-[11px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-emerald-600 rounded-sm" />
                    <span className="text-slate-550">Approved / Confirmed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-amber-500 rounded-sm" />
                    <span className="text-slate-550">Pending Approval</span>
                  </div>
                </div>
              </div>

              {/* Sidebar layout: details on selected days */}
              <div className="bg-white border rounded-2xl p-6 shadow-xs space-y-4">
                <h3 className="font-bold text-slate-900 border-b pb-3 font-display text-sm">
                  {selectedCalendarDay 
                    ? `Sessions Mapped on ${monthName} ${selectedCalendarDay}`
                    : "Daily Sessions Monitor"}
                </h3>

                {selectedCalendarDay ? (
                  <div className="space-y-3">
                    {getAppointmentsForDate(selectedCalendarDay).length === 0 ? (
                      <p className="text-slate-400 text-xs py-4 text-center leading-relaxed">No appointments booked for this date.</p>
                    ) : (
                      getAppointmentsForDate(selectedCalendarDay).map(appt => (
                        <div key={appt.id} className="bg-slate-50 p-4 border rounded-xl space-y-1.5 hover:bg-emerald-50/10 transition-all">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="font-bold text-slate-500">ID: {appt.id}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                              appt.status === "Approved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                            }`}>
                              {appt.status}
                            </span>
                          </div>
                          <div className="text-xs font-mono font-bold text-emerald-700">{appt.timeSlot}</div>
                          <h4 className="font-semibold text-slate-900 text-xs">{appt.clientName}</h4>
                          <p className="text-slate-500 text-[11px]"><span className="font-semibold text-slate-750">Focus:</span> {appt.concernType}</p>
                          {appt.notes && <p className="text-[10px] text-slate-400 italic">"{appt.notes}"</p>}
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 space-y-2">
                    <CalendarRange className="w-8 h-8 text-slate-350 mx-auto" />
                    <p className="text-slate-500 text-xs leading-relaxed px-4">
                      Select any date from the monthly table to review session details.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PORTAL VIEW 7: CONFIDENTIAL CHAT SERVICES WITH GEMINI AI  */}
        {/* ========================================================= */}
        {activePortalTab === "chat" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 flex items-center gap-2">
                  <MessageSquareHeart className="w-7 h-7 text-emerald-600 animate-pulse" />
                  <span>Interactive Guidance counseling chat</span>
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Confidential real-time counselling assistant integrated. Send messages below and standard administration will review your queries securely.
                </p>
              </div>

              {/* Counseling Admin Badge */}
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 border rounded-lg self-start">
                <span className="text-xs text-slate-400 font-semibold">Counseling Support:</span>
                <span className="text-xs font-bold text-emerald-800">Admin</span>
              </div>
            </div>

            {/* Chat Box panel */}
            <div className="bg-white border rounded-2xl shadow-xs overflow-hidden flex flex-col h-[520px]">
              
              {/* Header title */}
              <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
                  <span className="text-xs font-bold font-mono text-emerald-300">Live Virtual Counseling Room</span>
                </div>
                <span className="text-[10px] bg-slate-700 font-mono tracking-widest px-2.5 py-0.5 rounded uppercase font-bold text-slate-300">
                  🔒 100% Confidential
                </span>
              </div>

              {/* Chat messages stream */}
              <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50">
                {chatLogs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
                    <MessageSquareHeart className="w-10 h-10 text-slate-300 mb-2" />
                    <p className="text-xs font-semibold">No messages yet.</p>
                    <p className="text-[10px] max-w-xs mt-1 text-slate-400">Start the conversation by typing your first message below. This is a 100% secure space.</p>
                  </div>
                ) : (
                  chatLogs.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.sender === "User" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[75%] rounded-2xl p-4 shadow-2xs text-sm leading-relaxed ${msg.sender === "User" ? "bg-emerald-600 text-white rounded-br-none" : "bg-white border text-slate-800 rounded-bl-none"}`}>
                        {msg.sender === "Counselor" && (
                          <span className="text-[10px] text-emerald-700 font-bold block mb-1 font-mono uppercase">
                            Admin
                          </span>
                        )}
                        
                        <p className="whitespace-pre-line">{msg.text}</p>
                        
                        <span className={`text-[9px] block text-right mt-1.5 font-mono ${msg.sender === "User" ? "text-emerald-200" : "text-slate-400"}`}>
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  ))
                )}

                {/* Staff Response Status notice */}
                <div className="flex justify-center my-2">
                  <div className="bg-slate-50 border border-slate-200/60 rounded px-2.5 py-1 text-[10px] text-slate-500 font-mono tracking-wide flex items-center gap-1.5 shadow-3xs">
                    <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse" />
                    <span>Secure conversation with Administration</span>
                  </div>
                </div>
              </div>

              {/* Chat Input panel */}
              <form onSubmit={handleSendChatMessage} className="p-4 border-t bg-white flex gap-3">
                <input
                  type="text"
                  required
                  placeholder="Type your concern or follow-up question here..."
                  className="flex-grow border rounded px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  value={chatMessageInput}
                  onChange={(e) => setChatMessageInput(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 py-2 rounded text-xs transition-all cursor-pointer shadow-3xs shrink-0"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
