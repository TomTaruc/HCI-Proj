import React, { useState, useEffect } from "react";
import { 
  Appointment, 
  CounselingRecord, 
  Announcement, 
  Inquiry, 
  FollowUpReminder, 
  CounselingType,
  AnnouncementCategory,
  PriorityLevel
} from "../types";
import { 
  LayoutDashboard, 
  BookHeart, 
  FolderHeart, 
  Megaphone, 
  Inbox, 
  Users, 
  Map, 
  BellRing, 
  LogOut, 
  Search, 
  Plus, 
  Check, 
  X, 
  AlertCircle,
  Clock, 
  Trash2, 
  Edit3,
  Sparkles,
  HelpCircle,
  FileSpreadsheet,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Menu,
  ArrowRight,
  Shield,
  Filter,
  BarChart3,
  MessageSquare,
  CheckCheck
} from "lucide-react";

interface AdminPortalProps {
  user: any;
  onLogout: () => void;
}

export default function AdminPortal({ user, onLogout }: AdminPortalProps) {
  const [activeAdminTab, setActiveAdminTab] = useState<string>("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Admin Data states
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [records, setRecords] = useState<CounselingRecord[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [reminders, setReminders] = useState<FollowUpReminder[]>([]);
  const [barangayStats, setBarangayStats] = useState<any>({ barangayCoverage: [] });
  const [systemUsers, setSystemUsers] = useState<any[]>([]);
  const [analyticsMeta, setAnalyticsMeta] = useState<any>(null);

  // Loading indicator for tabs fetching
  const [isUsersLoading, setIsUsersLoading] = useState(false);

  // Add Counseling Record States
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [recClientName, setRecClientName] = useState("");
  const [recCounselor, setRecCounselor] = useState(user.fullName);
  const [recType, setRecType] = useState<CounselingType>("Academic");
  const [recDate, setRecDate] = useState("");
  const [recDuration, setRecDuration] = useState("45");
  const [recNotes, setRecNotes] = useState("");
  const [recFollowUp, setRecFollowUp] = useState(false);
  const [recFollowUpDate, setRecFollowUpDate] = useState("");
  const [recordSuccess, setRecordSuccess] = useState(false);

  // Add Announcement States
  const [showAddAnn, setShowAddAnn] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annCategory, setAnnCategory] = useState<AnnouncementCategory>("Schedule");
  const [annPriority, setAnnPriority] = useState<PriorityLevel>("Normal");
  const [annDesc, setAnnDesc] = useState("");
  const [annExpiry, setAnnExpiry] = useState("");
  const [annSuccess, setAnnSuccess] = useState(false);

  // Inquiry Reply States
  const [replyInquiryId, setReplyInquiryId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replySuccess, setReplySuccess] = useState(false);

  // Search and Filters
  const [apptSearch, setApptSearch] = useState("");
  const [apptFilter, setApptFilter] = useState("All");
  
  const [recordSearch, setRecordSearch] = useState("");
  const [recordFilter, setRecordFilter] = useState("All");

  const [inqFilter, setInqFilter] = useState("All");
  const [remFilter, setRemFilter] = useState("All");
  
  // Announcements filter, search & sorting states
  const [annSearch, setAnnSearch] = useState("");
  const [annCategoryFilter, setAnnCategoryFilter] = useState("All");
  const [annPriorityFilter, setAnnPriorityFilter] = useState("All");
  const [annSortOrder, setAnnSortOrder] = useState("newest");

  // Reports states
  const [reportTypeFilter, setReportTypeFilter] = useState("All");
  const [reportSearchTerm, setReportSearchTerm] = useState("");

  // Interactive Calendar Date state
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(null);

  // Confidential Conversations State
  const [allChatMessages, setAllChatMessages] = useState<any[]>([]);
  const [selectedChatUserId, setSelectedChatUserId] = useState<string | null>(null);
  const [adminChatInput, setAdminChatInput] = useState("");
  const [aiDraftResponse, setAiDraftResponse] = useState("");
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);

  // Sub-tab selection state inside Reports & Analytics
  const [reportsSubTab, setReportsSubTab] = useState<string>("audit"); // "audit", "appointments", "client-stats", "counselor-stats", "community-engagement", "analytics"

  // Sub-tab selection state inside Administration
  const [adminSubTab, setAdminSubTab] = useState<string>("access"); // "access", "alerts", "account", "roles"

  // Load Admin Roster data
  const loadAdminData = () => {
    fetch("/api/appointments?role=Admin")
      .then((res) => res.json())
      .then((data) => setAppointments(data))
      .catch((e) => console.error("Error fetching appointments:", e));

    fetch("/api/records")
      .then((res) => res.json())
      .then((data) => setRecords(data))
      .catch((e) => console.error("Error fetching records:", e));

    fetch("/api/announcements")
      .then((res) => res.json())
      .then((data) => setAnnouncements(data))
      .catch((e) => console.error("Error fetching announcements:", e));

    fetch("/api/inquiries")
      .then((res) => res.json())
      .then((data) => setInquiries(data))
      .catch((e) => console.error("Error fetching inquiries:", e));

    fetch("/api/reminders")
      .then((res) => res.json())
      .then((data) => setReminders(data))
      .catch((e) => console.error("Error fetching reminders:", e));

    fetch("/api/barangay-stats")
      .then((res) => res.json())
      .then((data) => setBarangayStats(data))
      .catch((e) => console.error("Error fetching barangays:", e));

    // Fetch All Chat Messages for the Consultation desk
    fetch("/api/chat/messages")
      .then((res) => res.json())
      .then((data) => setAllChatMessages(data))
      .catch((e) => console.error("Error fetching all chat messages:", e));
  };

  const loadUsersData = () => {
    setIsUsersLoading(true);
    fetch("/api/admin/users")
      .then((res) => res.json())
      .then((data) => {
        setSystemUsers(data);
        setIsUsersLoading(false);
      })
      .catch((e) => {
        console.error("Error fetching users:", e);
        setIsUsersLoading(false);
      });
  };

  const loadAnalyticsData = () => {
    fetch("/api/admin/analytics")
      .then((res) => res.json())
      .then((data) => setAnalyticsMeta(data))
      .catch((e) => console.error("Error fetching analytics:", e));
  };

  // Perform full reload on initial boot
  useEffect(() => {
    loadAdminData();
    loadUsersData();
    loadAnalyticsData();
    const interval = setInterval(loadAdminData, 8000);
    return () => clearInterval(interval);
  }, []);

  // Update user roles
  const handleUpdateRole = async (userId: string, currentRole: string) => {
    const nextRole = currentRole === "Admin" ? "User" : "Admin";
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole })
      });
      if (response.ok) {
        loadUsersData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete profile with Relational Database checkups
  const handleDeleteUser = async (userId: string) => {
    if (userId === user.id) {
      alert("You cannot terminate your own active staff session!");
      return;
    }
    if (!confirm("Relational Integrity warning: deleting this profile will perform a CASCADE removal. This permanently clears their appointments, reminders, and notifications. Proceed?")) return;
    try {
      const response = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      if (response.ok) {
        loadUsersData();
        loadAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update Appointment Status (Confirm / Decline / Complete)
  const handleUpdateStatus = async (apptId: string, status: string) => {
    try {
      const response = await fetch(`/api/appointments/${apptId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminId: user.id })
      });
      if (response.ok) {
        loadAdminData();
        loadAnalyticsData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit Counseling Session Record Form (PUT with cascading Follow-Up Reminders)
  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recClientName || !recDate || !recNotes) {
      alert("Please complete required client name, session date, and notes.");
      return;
    }

    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: recClientName,
          counselorName: recCounselor,
          counselingType: recType,
          sessionDate: recDate,
          durationMinutes: recDuration,
          sessionNotes: recNotes,
          followUpRequired: recFollowUp,
          followUpDate: recFollowUp ? recFollowUpDate : undefined
        })
      });

      if (res.ok) {
        setRecordSuccess(true);
        loadAdminData();
        loadAnalyticsData();
        // Clear inputs
        setRecClientName("");
        setRecNotes("");
        setRecFollowUp(false);
        setRecFollowUpDate("");
        setTimeout(() => {
          setShowAddRecord(false);
          setRecordSuccess(false);
        }, 1200);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create Announcement
  const handleAddAnn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annDesc) {
      alert("Please enter title and announcement descriptions.");
      return;
    }

    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: annTitle,
          category: annCategory,
          priorityLevel: annPriority,
          description: annDesc,
          expiryDate: annExpiry,
          adminName: user.fullName
        })
      });

      if (res.ok) {
        setAnnSuccess(true);
        loadAdminData();
        setAnnTitle("");
        setAnnDesc("");
        setAnnExpiry("");
        setTimeout(() => {
          setShowAddAnn(false);
          setAnnSuccess(false);
        }, 1200);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Announcement
  const handleDeleteAnn = async (annId: string) => {
    if (!confirm("Are you sure you want to delete this bulletin notice?")) return;
    try {
      const res = await fetch(`/api/announcements/${annId}`, { method: "DELETE" });
      if (res.ok) loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  // Reply to Contact Inquiries
  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText || !replyInquiryId) return;

    try {
      const res = await fetch(`/api/inquiries/${replyInquiryId}/respond`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response: replyText })
      });

      if (res.ok) {
        setReplySuccess(true);
        loadAdminData();
        setReplyText("");
        setTimeout(() => {
          setReplyInquiryId(null);
          setReplySuccess(false);
        }, 1200);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Complete reminder
  const handleCompleteReminder = async (remId: string) => {
    try {
      const res = await fetch(`/api/reminders/${remId}/complete`, { method: "PUT" });
      if (res.ok) loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  // Export metadata simulation
  const triggerExport = (format: string) => {
    alert(`Successfully generated and downloaded TheraPath audit log (Format: ${format}). This file complies with health confidentiality guidelines.`);
  };

  const triggerPrint = () => {
    window.print();
  };

  // KPI calculations
  const totalCount = appointments.length;
  const pendingRequests = appointments.filter(a => a.status === "Pending").length;
  const completedSessions = appointments.filter(a => a.status === "Completed").length;
  const highPriorityCases = reminders.filter(r => r.priorityLevel === "High" && r.status === "Pending").length;

  const pendingInquiriesCount = inquiries.filter(i => i.status === "Pending").length;
  const pendingRemindersCount = reminders.filter(r => r.status === "Pending").length;

  // Filter application sets
  const filteredAppointments = appointments.filter((a) => {
    const term = apptSearch.toLowerCase();
    const matchSearch =
      a.clientName.toLowerCase().includes(term) ||
      a.id.toLowerCase().includes(term) ||
      a.concernType.toLowerCase().includes(term);

    if (apptFilter === "All") return matchSearch;
    return matchSearch && a.status === apptFilter;
  });

  const filteredRecords = records.filter((r) => {
    const term = recordSearch.toLowerCase();
    const matchSearch = 
      r.clientName.toLowerCase().includes(term) || 
      r.counselingType.toLowerCase().includes(term) ||
      r.sessionNotes.toLowerCase().includes(term);

    if (recordFilter === "All") return matchSearch;
    return matchSearch && r.counselingType === recordFilter;
  });

  const filteredInquiries = inquiries.filter((i) => {
    if (inqFilter === "All") return true;
    return i.status === inqFilter;
  });

  const filteredReminders = reminders.filter((r) => {
    if (remFilter === "All") return true;
    return r.priorityLevel === remFilter;
  });

  const filteredNavAnnouncements = announcements
    .filter((ann) => {
      const term = annSearch.toLowerCase();
      const matchesSearch = 
        ann.title.toLowerCase().includes(term) || 
        ann.description.toLowerCase().includes(term) ||
        (ann.adminName || "").toLowerCase().includes(term);
      
      const matchesCategory = annCategoryFilter === "All" || ann.category === annCategoryFilter;
      const matchesPriority = annPriorityFilter === "All" || ann.priorityLevel === annPriorityFilter;
      return matchesSearch && matchesCategory && matchesPriority;
    })
    .sort((a, b) => {
      if (annSortOrder === "newest") {
        return new Date(b.datePosted).getTime() - new Date(a.datePosted).getTime();
      } else if (annSortOrder === "oldest") {
        return new Date(a.datePosted).getTime() - new Date(b.datePosted).getTime();
      } else if (annSortOrder === "alphabetical") {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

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
    return appointments.filter(a => a.date === dateStr && a.status === "Approved");
  };

  // Redesigned Sidebar Setup with Grouped Navigation for Institutional Hierarchy
  const sidebarGroups = [
    {
      title: "OPERATIONS",
      items: [
        { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
        { id: "appointments", label: "Appointments", icon: <BookHeart className="w-4 h-4 shrink-0" />, badge: pendingRequests },
        { id: "records", label: "Client Records", icon: <FolderHeart className="w-4 h-4 shrink-0" /> },
        { id: "reminders", label: "Follow-Up Reminders", icon: <BellRing className="w-4 h-4 shrink-0" />, badge: pendingRemindersCount },
      ]
    },
    {
      title: "COMMUNITY SERVICES",
      items: [
        { id: "announcements", label: "Announcements", icon: <Megaphone className="w-4 h-4 shrink-0" /> },
        { id: "inquiries", label: "Inquiry Manager", icon: <Inbox className="w-4 h-4 shrink-0" />, badge: pendingInquiriesCount },
        { id: "roster", label: "Counselor Roster", icon: <Users className="w-4 h-4 shrink-0" /> },
        { id: "consultations", label: "Client Consultations", icon: <MessageSquare className="w-4 h-4 shrink-0" /> },
      ]
    },
    {
      title: "SCHEDULING",
      items: [
        { id: "calendar", label: "Calendar", icon: <CalendarIcon className="w-4 h-4 shrink-0" /> },
      ]
    },
    {
      title: "REPORTS & ANALYTICS",
      items: [
        { id: "reports", label: "Reports & Analytics", icon: <FileSpreadsheet className="w-4 h-4 shrink-0" /> },
      ]
    },
    {
      title: "ADMINISTRATION",
      items: [
        { id: "administration", label: "Administration", icon: <Shield className="w-4 h-4 shrink-0" /> },
      ]
    }
  ];

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-sans text-slate-800 antialiased selection:bg-emerald-100">
      
      {/* MOBILE HEADER FOR SIDEBAR TOGGLE */}
      <div className="lg:hidden flex items-center justify-between w-full bg-slate-900 border-b border-slate-800 text-white p-3.5 fixed top-0 left-0 z-40 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-700 p-1 rounded-md text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-bold tracking-tight text-sm">TheraPath Guidance Office</span>
        </div>
        <button 
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          className="p-1.5 border border-slate-700 rounded text-slate-300 hover:text-white"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* ADMIN SIDECAR COLLAPSIBLE BAR */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 bg-[#FFFFFF] border-r border-[#E6EAE8] flex flex-col justify-between transition-all duration-300 transform 
          lg:translate-x-0 ${isMobileSidebarOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0"}
          ${isSidebarCollapsed ? "lg:w-16" : "lg:w-64"}`}
      >
        <div className="flex flex-col flex-grow overflow-y-auto">
          
          {/* Header Info Banner */}
          <div className="p-4 border-b border-[#E6EAE8] flex items-center justify-between">
            <div className={`flex items-center gap-2.5 transition-opacity ${isSidebarCollapsed ? "lg:opacity-0 lg:w-0 overflow-hidden" : "opacity-100"}`}>
              <div className="p-1.5 bg-[#1E7A5A] rounded text-white shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <span className="text-[#1F2937] text-sm font-bold tracking-tight block font-sans">TheraPath System</span>
                <span className="text-[9px] block font-mono text-[#1E7A5A] font-bold tracking-wider">MUNICIPAL GOVERNMENT</span>
              </div>
            </div>

            {/* Collapse Trigger on Desktop */}
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="hidden lg:flex p-1 border border-[#E6EAE8] rounded bg-slate-55 text-slate-500 hover:text-[#1E7A5A] hover:bg-[#F3F7F5] cursor-pointer"
            >
              <ChevronLeft className={`w-3.5 h-3.5 transform transition-transform duration-300 ${isSidebarCollapsed ? "rotate-180" : ""}`} />
            </button>
          </div>

          {/* Active Admin Identity profile - Clean and Institutional */}
          <div className={`p-3 mx-3 my-4 rounded-lg bg-[#F3F7F5] border border-[#E6EAE8] flex items-center gap-2.5 ${isSidebarCollapsed ? "lg:justify-center lg:mx-1" : ""}`}>
            <div className="w-8 h-8 rounded-full bg-[#1E7A5A] font-bold text-white text-xs flex items-center justify-center shrink-0">
              {user.fullName ? user.fullName[0] : "A"}
            </div>
            {!isSidebarCollapsed && (
              <div className="overflow-hidden leading-tight">
                <h4 className="text-xs font-bold text-[#1F2937] truncate">{user.fullName}</h4>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1E7A5A] shrink-0 inline-block" />
                  <span className="text-[10px] text-slate-500 font-medium">Officer (Active Duty)</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Statistic Sidebar Board (Density booster & very official) */}
          {!isSidebarCollapsed && (
            <div className="mx-3 mb-4 p-2.5 rounded bg-[#F3F7F5]/50 border border-[#E6EAE8]">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">Live Duty Standby</span>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 font-mono">
                <div className="bg-white border border-[#E6EAE8] px-2 py-1.5 rounded">
                  <span className="block text-amber-600 font-extrabold text-[11px]">{pendingRequests}</span>
                  Pending Appts
                </div>
                <div className="bg-white border border-[#E6EAE8] px-2 py-1.5 rounded">
                  <span className="block text-[#1E7A5A] font-extrabold text-[11px]">{pendingInquiriesCount}</span>
                  Open Inquiries
                </div>
              </div>
            </div>
          )}

          {/* Nav menu links list - Compact and Grouped hierarchy */}
          <nav className="flex-grow px-3.5 space-y-3.5 pb-6">
            {sidebarGroups.map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-1">
                {!isSidebarCollapsed && (
                  <h5 className="text-[9px] uppercase tracking-widest text-[#1E7A5A] font-bold px-2.5 pt-1.5 pb-0.5">
                    {group.title}
                  </h5>
                )}
                <div className="space-y-0.5">
                  {group.items.map((tab) => {
                    const active = activeAdminTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                           setActiveAdminTab(tab.id);
                           setIsMobileSidebarOpen(false);
                        }}
                        title={tab.label}
                        className={`w-full flex items-center gap-2.5 py-1.5 rounded text-xs transition-all duration-150 relative cursor-pointer
                          ${isSidebarCollapsed ? "lg:justify-center px-0 text-center" : "px-2.5"}
                          ${active 
                            ? "bg-[#DFF3E9] text-[#1E7A5A] font-semibold border-l-[3px] border-[#1E7A5A] shadow-xs" 
                            : "text-[#1F2937] hover:bg-[#F3F7F5] hover:text-[#1E7A5A]"}`}
                      >
                        <div className={`shrink-0 ${active ? "text-[#1E7A5A]" : "text-slate-400"}`}>{tab.icon}</div>
                        <span className={`transition-opacity truncate ${isSidebarCollapsed ? "lg:hidden font-medium" : "inline"}`}>
                          {tab.label}
                        </span>
                        
                        {tab.badge && tab.badge > 0 && !isSidebarCollapsed && (
                          <span className="ml-auto bg-[#1E7A5A] text-white text-[10px] font-bold font-mono py-0.5 px-1.5 rounded">
                            {tab.badge}
                          </span>
                        )}
                        {tab.badge && tab.badge > 0 && isSidebarCollapsed && (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Footer Logout Action - more compact */}
        <div className="p-3 border-t border-[#E6EAE8]">
          <button
            onClick={onLogout}
            title="Logout Session"
            className={`w-full flex items-center gap-2 py-2 rounded text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all cursor-pointer
              ${isSidebarCollapsed ? "lg:justify-center px-0" : "px-2"}`}
          >
            <LogOut className="w-4 h-4 shrink-0 text-rose-500" />
            <span className={`${isSidebarCollapsed ? "lg:hidden font-mono" : "text-xs font-semibold"}`}>
              Exit Session
            </span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER OFFSET */}
      <main className={`flex-grow min-h-screen pt-16 lg:pt-6 px-4 sm:px-6 pb-12 transition-all duration-300
        ${isSidebarCollapsed ? "lg:pl-20" : "lg:pl-72"}`}
      >
        
        {/* ========================================================= */}
        {/* ADMIN TAB 1: COCKPIT DASHBOARD OVERVIEW                   */}
        {/* ========================================================= */}
        {activeAdminTab === "dashboard" && (
          <div className="space-y-8 animate-fade-in text-slate-800">
            
            {/* Greeting Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b pb-6 gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 font-display">
                  Welcome back, {user.fullName}!
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Unified cockpit overview representing counseling metrics for Barangay Sta. Ana, Taytay, Rizal.
                </p>
              </div>

              {/* Quick Shortcuts Tool */}
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => setActiveAdminTab("appointments")}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Review Appts</span>
                </button>
                <button 
                  onClick={() => setShowAddRecord(true)}
                  className="bg-white hover:bg-slate-50 text-slate-800 border font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-xs"
                >
                  <FolderHeart className="w-4 h-4 text-emerald-600" />
                  <span>Log Walk-in Match</span>
                </button>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border p-5 rounded-2xl flex items-center justify-between shadow-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-slate-400 block mb-0.5">Total Appointments</span>
                  <h3 className="text-3xl font-extrabold font-mono text-slate-900 leading-none">{totalCount}</h3>
                </div>
                <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
                  <BookHeart className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border p-5 rounded-2xl flex items-center justify-between shadow-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-slate-400 block mb-0.5">Pending Requests</span>
                  <h3 className="text-3xl font-extrabold font-mono text-amber-600 leading-none">{pendingRequests}</h3>
                </div>
                <div className="p-3 bg-amber-100 text-amber-700 rounded-xl relative">
                  <Clock className="w-6 h-6" />
                  {pendingRequests > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-amber-500 rounded-full animate-ping" />
                  )}
                </div>
              </div>

              <div className="bg-white border p-5 rounded-2xl flex items-center justify-between shadow-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-slate-400 block mb-0.5">Completed Sessions</span>
                  <h3 className="text-3xl font-extrabold font-mono text-purple-700 leading-none">{completedSessions}</h3>
                </div>
                <div className="p-3 bg-purple-100 text-purple-700 rounded-xl">
                  <FolderHeart className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white border p-5 rounded-2xl flex items-center justify-between shadow-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-slate-400 block mb-0.5">Overdue Reminders</span>
                  <h3 className="text-3xl font-extrabold font-mono text-rose-700 leading-none">{highPriorityCases}</h3>
                </div>
                <div className="p-3 bg-rose-100 text-rose-700 rounded-xl">
                  <AlertCircle className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Two Column Grid layout containing live statistical updates & alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Recent Scheduled Activity */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white border rounded-2xl overflow-hidden shadow-xs">
                  <div className="p-5 border-b flex justify-between items-center">
                    <h2 className="font-bold font-display text-slate-900 text-base">
                      Recent Scheduled Activity
                    </h2>
                    <span className="text-[11px] font-mono text-slate-400">Top 5 Slots</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600">
                      <thead className="bg-slate-50 text-[10px] text-slate-400 uppercase tracking-widest border-b font-bold">
                        <tr>
                          <th className="py-3.5 px-6">Client Name</th>
                          <th className="py-3.5 px-6">Concern Focus</th>
                          <th className="py-3.5 px-6">Session Date & Time</th>
                          <th className="py-3.5 px-6">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {appointments.slice(0, 5).map((appt) => (
                          <tr key={appt.id} className="hover:bg-slate-50/50">
                            <td className="py-3.5 px-6 font-semibold text-slate-800">
                              {appt.clientName}
                            </td>
                            <td className="py-3.5 px-6 text-xs font-mono">{appt.concernType}</td>
                            <td className="py-3.5 px-6">
                              {appt.date} • {appt.timeSlot}
                            </td>
                            <td className="py-3.5 px-6">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${appt.status === "Approved" ? "bg-emerald-100 text-emerald-800" : appt.status === "Pending" ? "bg-amber-100 text-amber-800" : appt.status === "Completed" ? "bg-purple-100 text-purple-800" : "bg-rose-100 text-rose-800"}`}>
                                {appt.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Patient / Account Composition Overview */}
                <div className="bg-white border rounded-2xl p-6 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm mb-1 font-display">Client Records Composition</h3>
                    <p className="text-slate-500 text-[11px] leading-relaxed mb-4">Account types distribution comparing normal registers versus full private anonymous modes.</p>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Registered Accounts</span>
                        <span className="font-bold font-mono">
                          {appointments.filter(a => !a.isAnonymous).length} clients
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="bg-emerald-600 h-full rounded-full" style={{ width: "70%" }} />
                      </div>
                      <div className="flex justify-between items-center text-xs pt-1">
                        <span className="text-slate-500">Anonymous Mode requests</span>
                        <span className="font-bold font-mono text-slate-900">
                          {appointments.filter(a => a.isAnonymous).length} clients
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="bg-slate-400 h-full rounded-full" style={{ width: "30%" }} />
                      </div>
                    </div>
                  </div>

                  {/* Operational Shortcuts Info */}
                  <div className="bg-emerald-950/5 border border-emerald-500/10 p-5 rounded-2xl flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-emerald-900 text-xs uppercase font-mono tracking-wider mb-1.5">Weekly Guidance Motto</h4>
                      <p className="text-slate-650 text-xs leading-relaxed italic">
                        "Your compassion and active counseling listening help residents transition through emotional, cognitive and career stress. Protect confidentiality diligently."
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-4 block text-right font-mono font-semibold">TheraPath System-Engine v2.4</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Inquiries Summary and alerts notifications log */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Recent Citizens Inquiries Alerts */}
                <div className="bg-white border rounded-2xl p-5 shadow-xs">
                  <h3 className="font-bold font-display text-slate-950 text-sm border-b pb-3 mb-3">
                    Recent Unanswered Questions
                  </h3>
                  <div className="space-y-4">
                    {inquiries.filter(i => i.status === "Pending").slice(0, 3).map(inq => (
                      <div key={inq.id} className="text-xs space-y-1 bg-slate-50 hover:bg-emerald-50/10 border p-3 rounded-xl">
                        <div className="flex justify-between text-[10px] font-mono text-slate-400 font-semibold">
                          <span>Ref: {inq.id}</span>
                          <span>{inq.fullName}</span>
                        </div>
                        <h4 className="font-bold text-slate-900 truncate">{inq.subject}</h4>
                        <p className="text-slate-500 text-[10px] truncate">"{inq.message}"</p>
                        <button 
                          onClick={() => {
                            setActiveAdminTab("inquiries");
                            setReplyInquiryId(inq.id);
                          }}
                          className="text-emerald-700 font-bold block pt-1.5 hover:underline"
                        >
                          Respond Feedback &gt;
                        </button>
                      </div>
                    ))}
                    {inquiries.filter(i => i.status === "Pending").length === 0 && (
                      <p className="text-slate-400 text-xs text-center py-4">No citizen inquiries pending feedback.</p>
                    )}
                  </div>
                </div>

                {/* System Alarms notifications panel */}
                <div className="bg-slate-950 text-white rounded-2xl p-5 shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                  <h3 className="font-bold text-slate-100 text-sm border-b border-white/5 pb-3 mb-3">
                    Operational Checklist
                  </h3>
                  <ul className="space-y-3 text-[11px] text-slate-300">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      <span>Respond to {pendingInquiriesCount} Citizen Questions</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span>Review and audit {pendingRequests} Scheduled Appointments</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                      <span>Monitor over-due follow-ups</span>
                    </li>
                  </ul>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* ADMIN TAB 2: MANAGE APPOINTMENTS                          */}
        {/* ========================================================= */}
        {activeAdminTab === "appointments" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 font-display">
                  Client Appointment Auditing
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Approve, decline, cancel, or flag priority level for logged resident requests.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search name, ref..."
                    className="border text-sm rounded-lg pl-9 pr-4 py-1.5 w-48 bg-white"
                    value={apptSearch}
                    onChange={(e) => setApptSearch(e.target.value)}
                  />
                </div>

                <div className="flex gap-1">
                  {["All", "Pending", "Approved", "Completed", "Cancelled"].map((item) => (
                    <button
                      key={item}
                      onClick={() => setApptFilter(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${apptFilter === item ? "bg-emerald-600 text-white" : "bg-white border text-slate-650 hover:bg-slate-50"}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* List entries */}
            <div className="space-y-4">
              {filteredAppointments.length === 0 ? (
                <div className="bg-white border p-12 text-center rounded-2xl text-slate-405">
                  <HelpCircle className="w-12 h-12 mx-auto mb-2 text-slate-200" />
                  <span>No appointments match the active criteria tools.</span>
                </div>
              ) : (
                filteredAppointments.map((appt) => (
                  <div key={appt.id} className="bg-white border p-6 rounded-2xl relative flex flex-col md:flex-row justify-between gap-6 hover:border-emerald-500/10 transition-colors shadow-xs">
                    <div className="space-y-2 flex-grow">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono font-bold bg-slate-105 py-0.5 px-2.5 rounded text-slate-600">
                          {appt.id}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${appt.status === "Approved" ? "bg-emerald-100 text-emerald-800" : appt.status === "Pending" ? "bg-amber-100 text-amber-800" : appt.status === "Completed" ? "bg-purple-100 text-purple-800" : "bg-rose-100 text-rose-800"}`}>
                          {appt.status}
                        </span>
                        {appt.priorityLevel === "High" && (
                          <span className="text-[9px] bg-red-100 text-red-800 font-bold uppercase py-0.5 px-2 rounded-full">
                            High Priority Case
                          </span>
                        )}
                        {appt.isAnonymous && (
                          <span className="text-[9px] bg-sky-100 text-sky-850 font-bold uppercase py-0.5 px-2 rounded-full">
                            Incognito
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold font-display text-slate-900">{appt.clientName}</h3>
                      
                      <div className="grid grid-cols-2 gap-4 text-xs text-slate-505">
                        <div>
                          <p><span className="font-semibold text-slate-700">Email:</span> {appt.clientEmail || "[Anonymous - Hidden]"}</p>
                          <p><span className="font-semibold text-slate-700">Phone:</span> {appt.clientPhone || "[Anonymous - Hidden]"}</p>
                        </div>
                        <div>
                          <p><span className="font-semibold text-slate-700">Type:</span> {appt.concernType} Counseling</p>
                          <p className="font-mono"><span className="font-semibold text-slate-700">Reserved Slot:</span> {appt.date} • {appt.timeSlot}</p>
                        </div>
                      </div>

                      {appt.notes && (
                        <p className="bg-slate-50 text-xs italic text-slate-550 p-3 rounded-lg border leading-relaxed">
                          "{appt.notes}"
                        </p>
                      )}
                    </div>

                    {/* Operational auditing triggers */}
                    <div className="flex flex-row md:flex-col justify-end items-end gap-2 shrink-0 self-start md:self-stretch">
                      {appt.status === "Pending" && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(appt.id, "Approved")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-2 rounded-lg font-bold cursor-pointer transition-all w-full text-center"
                          >
                            Confirm Appointment
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(appt.id, "Cancelled")}
                            className="bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs px-4 py-2 rounded-lg font-bold cursor-pointer w-full text-center"
                          >
                            Decline Session
                          </button>
                        </>
                      )}

                      {appt.status === "Approved" && (
                        <>
                          <button
                            onClick={() => handleUpdateStatus(appt.id, "Completed")}
                            className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-4 py-2 rounded-lg font-bold cursor-pointer transition-all w-full text-center"
                          >
                            Mark Session Complete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* ADMIN TAB 3: CLIENT RECORDS & +NEW DIRECTORY REGISTRY     */}
        {/* ========================================================= */}
        {activeAdminTab === "records" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 font-display">
                  Client Counseling Logs Directory
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Pristine clinical logs. Register and review session notes for walk-ins or scheduled booked clients.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowAddRecord(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ New Session Log</span>
                </button>
              </div>
            </div>

            {/* List counseling record cards */}
            <div className="space-y-4">
              {filteredRecords.map((rec) => (
                <div key={rec.id} className="bg-white border p-6 rounded-2xl shadow-xs">
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <span className="text-[10px] font-mono font-bold bg-slate-100 py-0.5 px-2 rounded col-slate-500">
                      {rec.id}
                    </span>
                    <span className="text-xs bg-emerald-50 text-emerald-800 py-0.5 px-2 rounded-full font-bold">
                      {rec.counselingType} Counseling
                    </span>
                  </div>

                  <h3 className="text-lg font-bold font-display text-slate-950">{rec.clientName}</h3>
                  
                  <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 mt-2">
                    <p><span className="font-semibold text-slate-700">Assigned Counselor:</span> {rec.counselorName}</p>
                    <p><span className="font-semibold text-slate-700">Session Date:</span> {rec.sessionDate} • {rec.durationMinutes} minutes</p>
                  </div>

                  <div className="bg-slate-50 border p-4 rounded-xl text-xs text-slate-650 mt-4 leading-relaxed font-serif">
                    "{rec.sessionNotes}"
                  </div>

                  {rec.followUpRequired && rec.followUpDate && (
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 rounded-lg p-2.5 max-w-fit">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Relational Cascade notice: Auto due date reminder set for {rec.followUpDate}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Modals are kept identically here to respect baseline workflows */}
            {showAddRecord && (
              <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl border animate-scale-up text-slate-800">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-display font-bold text-slate-950 text-lg">
                      New Counseling Document Registry
                    </h3>
                    <button
                      onClick={() => setShowAddRecord(false)}
                      className="text-slate-450 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {recordSuccess && (
                    <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-105 mb-4 text-center">
                      <p className="text-xs font-semibold">Document logged database successfully! Propagating reminders...</p>
                    </div>
                  )}

                  <form onSubmit={handleAddRecord} className="space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                          Client full Name
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Juan Dela Cruz"
                          className="w-full border rounded-lg p-2.5 text-sm bg-white"
                          value={recClientName}
                          onChange={(e) => setRecClientName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                          Counselor Name
                        </label>
                        <input
                          type="text"
                          required
                          disabled
                          className="w-full border rounded-lg p-2.5 text-sm bg-slate-100 text-slate-450 font-semibold"
                          value={recCounselor}
                          onChange={(e) => setRecCounselor(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                          Counseling Focus
                        </label>
                        <select
                          className="w-full border rounded-lg p-2 text-xs bg-white h-9"
                          value={recType}
                          onChange={(e) => setRecType(e.target.value as CounselingType)}
                        >
                          <option value="Academic">Academic</option>
                          <option value="Career">Career</option>
                          <option value="Personal">Personal Development</option>
                          <option value="Family">Family Support</option>
                          <option value="Mental Health">Mental Health Focus</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                          Date Mapped
                        </label>
                        <input
                          type="date"
                          required
                          className="w-full border rounded-lg p-2 text-xs bg-white h-9"
                          value={recDate}
                          onChange={(e) => setRecDate(e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                          Duration (min)
                        </label>
                        <input
                          type="number"
                          required
                          className="w-full border rounded-lg p-2.5 text-sm bg-white h-9"
                          value={recDuration}
                          onChange={(e) => setRecDuration(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                        Coping & Session notes Details
                      </label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Write professional feedback comments and details..."
                        className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                        value={recNotes}
                        onChange={(e) => setRecNotes(e.target.value)}
                      />
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                      <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          className="rounded text-emerald-600"
                          checked={recFollowUp}
                          onChange={(e) => setRecFollowUp(e.target.checked)}
                        />
                        <span>Check if follow up session is required?</span>
                      </label>

                      {recFollowUp && (
                        <div>
                          <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                            Follow up due date target
                          </label>
                          <input
                            type="date"
                            required
                            min={new Date().toISOString().split("T")[0]}
                            className="border rounded-lg p-2 text-sm bg-white"
                            value={recFollowUpDate}
                            onChange={(e) => setRecFollowUpDate(e.target.value)}
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-3 rounded-xl transition-all cursor-pointer shadow-sm"
                    >
                      Audit Session log
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* ADMIN TAB 4: ANNOUNCEMENTS PUBLICATION BULLETING          */}
        {/* ========================================================= */}
        {activeAdminTab === "announcements" && (
          <div className="space-y-5 animate-fade-in text-slate-800">
            
            {/* Header info bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display">
                  System Announcements Board
                </h1>
                <p className="text-slate-500 text-xs mt-0.5">
                  Publish notices, schedule adjustments, and emergency service updates for Barangay residents.
                </p>
              </div>

              <div>
                <button
                  onClick={() => setShowAddAnn(true)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs px-3.5 py-2 rounded transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Publish Notice</span>
                </button>
              </div>
            </div>

            {/* HIGH-DENSITY SEARCH, FILTER & SORT BAR */}
            <div className="bg-white border rounded-lg p-3.5 flex flex-col md:flex-row gap-3 items-center justify-between shadow-2xs">
              <div className="w-full md:w-auto flex-grow max-w-md relative">
                <input
                  type="text"
                  placeholder="Search announcements by title or content..."
                  className="w-full bg-[#f8fafc] border rounded px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  value={annSearch}
                  onChange={(e) => setAnnSearch(e.target.value)}
                />
              </div>

              <div className="w-full md:w-auto flex flex-wrap gap-2.5 items-center">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] uppercase font-bold text-slate-450">Category:</span>
                  <select
                    className="bg-white border rounded px-2 py-1 text-xs text-slate-705"
                    value={annCategoryFilter}
                    onChange={(e) => setAnnCategoryFilter(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    <option value="Schedule">Schedule</option>
                    <option value="Event">Event</option>
                    <option value="Career">Career Placement</option>
                    <option value="Service">Service Project</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[10px] uppercase font-bold text-slate-450">Priority:</span>
                  <select
                    className="bg-white border rounded px-2 py-1 text-xs text-slate-705"
                    value={annPriorityFilter}
                    onChange={(e) => setAnnPriorityFilter(e.target.value)}
                  >
                    <option value="All">All Priorities</option>
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-[10px] uppercase font-bold text-slate-450">Sort:</span>
                  <select
                    className="bg-white border rounded px-2 py-1 text-xs text-slate-705"
                    value={annSortOrder}
                    onChange={(e) => setAnnSortOrder(e.target.value)}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="alphabetical">Title (A-Z)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Dense 3-column Layout grid */}
            {filteredNavAnnouncements.length === 0 ? (
              <div className="p-8 border border-dashed rounded-lg bg-slate-50 text-center text-slate-500 text-xs text-mono">
                No bulletin boards matched current sorting or search parameters.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredNavAnnouncements.map((ann) => (
                  <div 
                    key={ann.id} 
                    className="bg-white border hover:border-slate-350 p-4 rounded-lg relative flex flex-col justify-between transition-all duration-150 shadow-2xs hover:shadow-xs"
                  >
                    <div>
                      <div className="flex justify-between items-center gap-2 mb-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                            {ann.category}
                          </span>
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${ann.priorityLevel === "High" ? "bg-red-50 text-red-700 border border-red-100 uppercase" : "bg-slate-55 text-slate-500"}`}>
                            {ann.priorityLevel}
                          </span>
                        </div>
                        
                        <button
                          onClick={() => handleDeleteAnn(ann.id)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer p-1 rounded hover:bg-slate-50 self-start"
                          title="Archive notice"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="font-bold text-slate-900 text-sm leading-tight tracking-tight">{ann.title}</h3>
                      
                      <p className="text-slate-600 text-xs leading-relaxed mt-2 line-clamp-3" title={ann.description}>
                        {ann.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-2.5 border-t border-slate-100 flex justify-between items-center text-[9px] text-slate-400 font-mono">
                      <span className="truncate max-w-[120px]">By: {ann.adminName}</span>
                      <span>{ann.datePosted.split("T")[0]}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Compose Bulletin Modal */}
            {showAddAnn && (
              <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl border animate-scale-up text-slate-800">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-display font-bold text-slate-950 text-lg">
                      Compose New System Notice
                    </h3>
                    <button
                      onClick={() => setShowAddAnn(false)}
                      className="text-slate-450 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {annSuccess && (
                    <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-100 mb-4 text-center">
                      <p className="text-xs font-semibold font-mono">Bulletin broadcasted. Injected notifications into all clients...</p>
                    </div>
                  )}

                  <form onSubmit={handleAddAnn} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                        Bulletin Title Header
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Extended Counseling Hours"
                        className="w-full border rounded-lg p-2.5 text-sm bg-white"
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                          Bulletin Category
                        </label>
                        <select
                          className="w-full border rounded-lg p-2 text-xs bg-white h-9"
                          value={annCategory}
                          onChange={(e) => setAnnCategory(e.target.value as AnnouncementCategory)}
                        >
                          <option value="Schedule">Schedule</option>
                          <option value="Event">Event</option>
                          <option value="Career">Career Placement</option>
                          <option value="Service">Service Project</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                          Importance Priority
                        </label>
                        <select
                          className="w-full border rounded-lg p-2 text-xs bg-white h-9"
                          value={annPriority}
                          onChange={(e) => setAnnPriority(e.target.value as PriorityLevel)}
                        >
                          <option value="Normal">Normal</option>
                          <option value="High">High Priority</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                          Expiry Day Selection
                        </label>
                        <input
                          type="date"
                          min={new Date().toISOString().split("T")[0]}
                          className="w-full border rounded-lg p-2 text-xs bg-white h-9 text-slate-700"
                          value={annExpiry}
                          onChange={(e) => setAnnExpiry(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                        Notice Description Summary
                      </label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Write descriptions..."
                        className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                        value={annDesc}
                        onChange={(e) => setAnnDesc(e.target.value)}
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-3 rounded-xl transition-all cursor-pointer shadow-sm"
                    >
                      Publish Bulletin
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* ADMIN TAB 5: INQUIRY MANAGER                              */}
        {/* ========================================================= */}
        {activeAdminTab === "inquiries" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 font-display">
                  Citizen Inquiries Center
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Read and submit counselor feedback responses to citizen questions.
                </p>
              </div>

              <div className="flex gap-1.5 self-start">
                {["All", "Pending", "Responded"].map((itm) => (
                  <button
                    key={itm}
                    onClick={() => setInqFilter(itm)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${inqFilter === itm ? "bg-emerald-600 text-white" : "bg-white border text-slate-650 hover:bg-slate-50"}`}
                  >
                    {itm}
                  </button>
                ))}
              </div>
            </div>

            {/* List Inquiry cards */}
            <div className="space-y-4">
              {filteredInquiries.map((inq) => (
                <div key={inq.id} className="bg-white border p-6 rounded-2xl relative shadow-xs">
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <span className="text-[10px] font-mono bg-slate-100 py-0.5 px-2 rounded text-slate-500 font-bold">
                      ID: {inq.id}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${inq.status === "Responded" ? "bg-emerald-100 text-emerald-800" : "bg-rose-50 text-rose-800 animate-pulse"}`}>
                      {inq.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base">{inq.subject}</h3>
                  <p className="text-slate-650 text-xs mt-1.5"><span className="font-semibold text-slate-705">From:</span> {inq.fullName} ({inq.email || "[Anonymous]"})</p>
                  
                  <div className="bg-slate-50 border p-3 rounded-lg text-xs text-slate-600 italic mt-3 leading-relaxed">
                    "{inq.message}"
                  </div>

                  {inq.response ? (
                    <div className="bg-emerald-50/50 border border-emerald-150 p-4 rounded-xl text-xs col-slate-500 mt-4 leading-relaxed font-serif">
                      <span className="font-bold text-emerald-900 block mb-1 uppercase text-[9px] tracking-wider font-mono">My Staff Response:</span>
                      "{inq.response}"
                    </div>
                  ) : (
                    <div className="mt-4 pt-4 border-t flex justify-end">
                      <button
                        onClick={() => {
                          setReplyInquiryId(inq.id);
                          setReplyText("");
                        }}
                        className="bg-slate-900 hover:bg-slate-850 text-white text-xs px-4 py-1.5 rounded-lg font-bold cursor-pointer"
                      >
                        Respond to Inquiry
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Reply Modal */}
            {replyInquiryId && (
              <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border animate-scale-up text-slate-800">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-display font-bold text-slate-950 text-lg">
                      Submit Counselor Feedback
                    </h3>
                    <button
                      onClick={() => setReplyInquiryId(null)}
                      className="text-slate-450 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {replySuccess && (
                    <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-100 mb-4 text-center">
                      <p className="text-xs font-semibold font-mono">Response dispatched. Sender notification sent...</p>
                    </div>
                  )}

                  <form onSubmit={handleSendReply} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-slate-600 mb-1">
                        Respond Message text
                      </label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Write message feedback carefully..."
                        className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-2.5 rounded-lg transition-all cursor-pointer shadow-sm"
                    >
                      Submit Response
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* ADMIN TAB 6: STAFF ROSTER                                 */}
        {/* ========================================================= */}
        {activeAdminTab === "roster" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-950 font-display">
                Staff Guidance Counselor Roster
              </h1>
              <p className="text-slate-500 text-xs mt-1">
                Active certified guidance counselors managing clients inside Barangay Sta. Ana.
              </p>
            </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: "Dr. Aliyah Felipe", role: "Lead Counselor - Academic Focus", deg: "Ph.D. in Counseling Psychology", email: "admin@therapath.com", spec: "Academic Stress & Cognitive Coping", time: "Mon & Wed: 8AM-4PM", photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300&h=300" },
                { name: "Dr. Erika Cruz", role: "Career Counselor & Placements", deg: "M.A. in Career Development", email: "erika.cruz@therapath.com", spec: "Placement Anxiety & Career Direction", time: "Tue & Thu: 9AM-5PM", photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300&h=300" },
                { name: "Dr. Ariel Ocampo", role: "Personal Coping & Stress Counselor", deg: "Psy.D. in Clinical Family Psychology", email: "ariel.ocampo@therapath.com", spec: "Family Healing & Boundary Regulation", time: "Fri & Sat: 10AM-3PM", photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300&h=300" }
              ].map((c, i) => (
                <div key={i} className="bg-white border p-6 rounded-3xl text-center flex flex-col items-center hover:shadow-md transition-shadow relative">
                  <img 
                    src={c.photo}
                    alt={c.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-cover rounded-full mb-4 border border-slate-200"
                  />
                  <h3 className="font-bold text-slate-900 font-display text-lg">{c.name}</h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">{c.role}</p>
                  
                  <div className="mt-4 pt-3 border-t w-full text-xs text-slate-500 text-left space-y-1.5">
                    <p><span className="font-semibold text-slate-700">Education:</span> {c.deg}</p>
                    <p><span className="font-semibold text-slate-700">Specialty:</span> {c.spec}</p>
                    <p><span className="font-semibold text-slate-700">Hours:</span> {c.time}</p>
                  </div>

                  <span className="text-[10px] text-emerald-700 font-bold font-mono mt-4 block bg-emerald-50 px-2.5 py-1 rounded">{c.email}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* ADMIN TAB 8: FOLLOW UP REMINDERS                          */}
        {/* ========================================================= */}
        {activeAdminTab === "reminders" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 font-display">
                  System Follow-up Reminders
                </h1>
                <p className="text-slate-500 text-xs mt-1">
                  Active follow-up targets configured on client records session approvals.
                </p>
              </div>

              <div className="flex gap-1">
                {["All", "High", "Medium", "Low"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setRemFilter(item)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${remFilter === item ? "bg-emerald-600 text-white font-bold" : "bg-white border text-slate-650 hover:bg-slate-50"}`}
                  >
                    {item} Priority
                  </button>
                ))}
              </div>
            </div>

            {/* Reminder grid */}
            <div className="space-y-4">
              {filteredReminders.map(rem => (
                <div key={rem.id} className="bg-white border p-6 rounded-2xl relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase ${rem.priorityLevel === "High" ? "bg-red-100 text-red-800" : rem.priorityLevel === "Medium" ? "bg-amber-100 text-amber-800" : "bg-slate-105 text-slate-500"}`}>
                        {rem.priorityLevel} Importance
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${rem.status === "Completed" ? "bg-emerald-100 text-emerald-800" : "bg-amber-50 text-amber-850"}`}>
                        {rem.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 text-lg font-display">{rem.clientName}</h3>
                    <p className="text-xs text-slate-450"><span className="font-semibold text-slate-700">Concern:</span> {rem.concern}</p>
                    
                    <div className="flex items-center gap-4 text-xs font-mono text-slate-500 pt-1">
                      <span>👤 Counselor: {rem.counselorName}</span>
                      <span>📅 Last Session: {rem.lastSessionDate}</span>
                      <span className="font-bold text-slate-700">📅 Scheduled Due Date: {rem.dueDate}</span>
                    </div>
                  </div>

                  {rem.status === "Pending" && (
                    <button 
                      onClick={() => handleCompleteReminder(rem.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-2 rounded-xl font-bold cursor-pointer transition-all self-end md:self-auto shrink-0 shadow-sm"
                    >
                      Resolve Reminder
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* ADMIN TAB 9: CALENDAR                                     */}
        {/* ========================================================= */}
        {activeAdminTab === "calendar" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-955 font-display">
                  TheraPath Counseling Calendar Schedules
                </h1>
                <p className="text-slate-505 text-xs mt-1">
                  Interactive monthly dashboard displaying APPROVED counseling appointments. Click a day to view daily session arrangements.
                </p>
              </div>

              {/* Month navigation tools */}
              <div className="flex items-center gap-2 bg-white border p-1 rounded-xl shadow-xs self-start">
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

            {/* Calendar grid layout */}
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
                            <div className="h-1.5 w-full bg-emerald-600 rounded-full mt-1" />
                            <span className="text-[9px] font-mono font-bold block text-emerald-800 mt-0.5">
                              {dayAppointments.length} slot{dayAppointments.length > 1 ? "s" : ""}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sidebar layout: details on selected days */}
              <div className="bg-white border rounded-2xl p-6 shadow-xs space-y-4">
                <h3 className="font-bold text-slate-900 border-b pb-3 font-display">
                  {selectedCalendarDay 
                    ? `Sessions Mapped on ${monthName} ${selectedCalendarDay}`
                    : "Daily Sessions Monitor"}
                </h3>

                {selectedCalendarDay ? (
                  <div className="space-y-3">
                    {getAppointmentsForDate(selectedCalendarDay).length === 0 ? (
                      <p className="text-slate-400 text-xs py-4 text-center">No approved counseling sessions registered for this date.</p>
                    ) : (
                      getAppointmentsForDate(selectedCalendarDay).map(appt => (
                        <div key={appt.id} className="bg-slate-50 p-4 border rounded-xl space-y-1.5 hover:bg-emerald-50/10 transition-all">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="font-bold text-slate-500">Ref: {appt.id}</span>
                            <span className="text-emerald-700 font-bold">{appt.timeSlot}</span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-xs">{appt.clientName}</h4>
                          <p className="text-slate-500 text-[11px]"><span className="font-semibold text-slate-700">Concern:</span> {appt.concernType}</p>
                          {appt.notes && <p className="text-[10px] text-slate-400 italic">"{appt.notes}"</p>}
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <p className="text-slate-505 text-xs text-center py-12">Click any highlighted date square inside the coordinates table to audit approved counseling slots.</p>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* CLIENT CONSULTATION DESK (CONFIDENTIAL CHAT MANAGER)       */}
        {/* ========================================================= */}
        {activeAdminTab === "consultations" && (
          <div className="space-y-6 animate-fade-in text-slate-800">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans">
                Confidential Consultation Desk
              </h1>
              <p className="text-slate-500 text-xs mt-1 font-sans">
                Secure direct counseling channel link with verified municipality residents. Fully encrypted internally.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-white border rounded-xl overflow-hidden shadow-xs h-[600px] font-sans">
              
              {/* Left Column: Client selectors list */}
              <div className="border-r flex flex-col h-full bg-slate-50/50">
                <div className="p-3 border-b bg-white">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search citizens by name..."
                      className="w-full bg-slate-50 border rounded-lg pl-8 pr-3 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none placeholder-slate-400 font-sans"
                    />
                  </div>
                </div>

                <div className="flex-grow overflow-y-auto divide-y">
                  {(() => {
                    // Group chat messages by userId
                    const uniqueUserIds = Array.from(new Set(allChatMessages.map((m) => m.userId).filter(Boolean)));
                    
                    if (uniqueUserIds.length === 0) {
                      return (
                        <div className="text-center p-8 text-slate-400 text-xs font-mono">
                          No active confidential chat threads found.
                        </div>
                      );
                    }

                    return uniqueUserIds.map((uId) => {
                      const userMsgs = allChatMessages.filter((m) => m.userId === uId);
                      const lastMsg = userMsgs[userMsgs.length - 1];
                      const clientName = lastMsg ? lastMsg.clientName : "Anonymous Resident";
                      const isLastFromUser = lastMsg ? lastMsg.sender === "User" : false;
                      const active = selectedChatUserId === uId;

                      return (
                        <button
                          key={uId}
                          onClick={() => {
                            setSelectedChatUserId(uId);
                            setAiDraftResponse("");
                          }}
                          className={`w-full text-left p-3.5 transition-colors flex items-center justify-between hover:bg-slate-100/55 ${active ? "bg-emerald-50/80 border-l-4 border-emerald-600" : ""}`}
                        >
                          <div className="truncate pr-2">
                            <h4 className="font-bold text-xs text-slate-900 truncate">{clientName}</h4>
                            <p className="text-[11px] text-slate-500 truncate mt-0.5">
                              {lastMsg ? lastMsg.text : "No messages yet"}
                            </p>
                            <span className="text-[9px] text-slate-400 font-mono mt-1 block">
                              {lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                            </span>
                          </div>

                          <div className="shrink-0 flex flex-col items-end gap-1">
                            {isLastFromUser ? (
                              <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.5 rounded-sm font-mono animate-pulse">
                                Awaiting Reply
                              </span>
                            ) : (
                              <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded-sm font-mono">
                                Replied
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Center / Right Column: Chat thread dialog pane */}
              <div className="lg:col-span-2 flex flex-col h-full bg-white relative">
                {selectedChatUserId ? (
                  (() => {
                    const selectedUserMsgs = allChatMessages.filter((m) => m.userId === selectedChatUserId);
                    const selectedUserName = selectedUserMsgs[0]?.clientName || "Resident";
                    
                    return (
                      <>
                        {/* Conversation Header banner */}
                        <div className="p-3 border-b flex items-center justify-between bg-slate-50/20">
                          <div>
                            <h3 className="font-bold text-xs text-slate-900">{selectedUserName}</h3>
                            <span className="text-[9px] text-zinc-500 font-mono">Secure Direct Consulting Session Link</span>
                          </div>

                          <button
                            onClick={async () => {
                              if (isGeneratingDraft) return;
                              setIsGeneratingDraft(true);
                              try {
                                const lastUserMsg = selectedUserMsgs.filter(m => m.sender === "User").pop()?.text || "";
                                const res = await fetch("/api/ai/suggest-chat-reply", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ message: lastUserMsg, userName: selectedUserName })
                                });
                                if (res.ok) {
                                  const data = await res.json();
                                  setAiDraftResponse(data.suggestion);
                                  setAdminChatInput(data.suggestion);
                                }
                              } catch (e) {
                                console.error(e);
                              } finally {
                                setIsGeneratingDraft(false);
                              }
                            }}
                            disabled={isGeneratingDraft}
                            className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 font-semibold px-2.5 py-1.5 rounded text-[10px] flex items-center gap-1 transition-all cursor-pointer shadow-3xs"
                          >
                            <Sparkles className="w-3 h-3 text-indigo-600" />
                            <span>{isGeneratingDraft ? "Counselor AI Drafting..." : "Generate AI Suggestion"}</span>
                          </button>
                        </div>

                        {/* Message Dialog Bubble logs */}
                        <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50/30">
                          {selectedUserMsgs.map((msg) => {
                            const isUser = msg.sender === "User" || msg.sender === "Resident";
                            return (
                              <div
                                key={msg.id}
                                className={`flex ${isUser ? "justify-start" : "justify-end"}`}
                              >
                                <div className={`max-w-[80%] rounded p-3 text-xs shadow-3xs ${isUser ? "bg-white border rounded-tl-none text-slate-800" : "bg-emerald-700 text-white rounded-tr-none"}`}>
                                  <span className="block font-mono uppercase text-[9px] mb-1 tracking-wider opacity-75">
                                    {isUser ? selectedUserName : "Counselor Officer (Staff)"}
                                  </span>
                                  <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                                  <span className="block text-[8px] font-mono text-right mt-1.5 opacity-60">
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Compose reply container */}
                        <div className="p-3 border-t bg-slate-50/20">
                          {aiDraftResponse && (
                            <div className="mb-3 bg-indigo-50/90 border border-indigo-200/60 rounded p-2.5 text-xs text-indigo-950 leading-relaxed shadow-3xs">
                              <div className="flex items-center justify-between border-b border-indigo-200/30 pb-1 mb-1">
                                <span className="font-bold flex items-center gap-1 text-[10px] text-indigo-900"><Sparkles className="w-3 h-3 text-indigo-600" /> AI Suggestions:</span>
                                <button onClick={() => setAiDraftResponse("")} className="text-[9px] hover:underline text-indigo-700 font-mono">Dismiss</button>
                              </div>
                              <p className="italic font-sans text-[11px]">"{aiDraftResponse}"</p>
                              <button 
                                onClick={() => {
                                  setAdminChatInput(aiDraftResponse);
                                }}
                                className="mt-2 text-[9px] font-semibold bg-indigo-700 text-white rounded px-2 py-0.5 hover:bg-indigo-800 cursor-pointer"
                              >
                                Apply of Suggestion
                              </button>
                            </div>
                          )}

                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              if (!adminChatInput.trim()) return;

                              const payload = {
                                userId: selectedChatUserId,
                                clientName: selectedUserName,
                                sender: "Counselor",
                                text: adminChatInput
                              };

                              try {
                                const res = await fetch("/api/chat/message", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify(payload)
                                });
                                if (res.ok) {
                                  setAdminChatInput("");
                                  setAiDraftResponse("");
                                  loadAdminData();
                                }
                              } catch (err) {
                                console.error("Error submitting response:", err);
                              }
                            }}
                            className="flex gap-2"
                          >
                            <textarea
                              rows={2}
                              required
                              value={adminChatInput}
                              onChange={(e) => setAdminChatInput(e.target.value)}
                              placeholder={`Type direct confidential counseling response for ${selectedUserName}...`}
                              className="flex-grow border rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none bg-white resize-none font-sans"
                            />
                            <button
                              type="submit"
                              className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs px-4 py-2 rounded flex items-center justify-center shrink-0 self-end h-8 shadow-3xs"
                            >
                              Send Message
                            </button>
                          </form>
                        </div>
                      </>
                    );
                  })()
                ) : (
                  <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-400">
                    <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-300 mb-2">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-600 font-sans">Counseling Dialog Standby</p>
                    <p className="text-[11px] text-slate-400 mt-1 max-w-sm font-sans">Select a client conversation thread from the left list to review history and input real-time direct professional replies.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* REPORTS & ANALYTICS INTEGRATED HUB                         */}
        {/* ========================================================= */}
        {activeAdminTab === "reports" && (
          <div className="space-y-6 animate-fade-in text-slate-800 font-sans">
            <div className="border-b pb-4">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Reports & Analytics Hub
              </h1>
              <p className="text-slate-500 text-xs mt-1">
                Unified reporting center tracking audit logs, appointments statistics, and client demographical coping issues.
              </p>
            </div>

            {/* Sub-tab navigation selector bar */}
            <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-lg max-w-max border">
              {[
                { id: "audit", label: "Audit Reports" },
                { id: "appointments", label: "Appointment Statistics" },
                { id: "client-stats", label: "Client Statistics" },
              ].map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setReportsSubTab(sub.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-all cursor-pointer ${reportsSubTab === sub.id ? "bg-white text-slate-900 shadow-3xs" : "text-slate-500 hover:text-slate-800"}`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* REPORTS SUB-TAB 1: AUDIT REPORTS TABLE */}
            {reportsSubTab === "audit" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 border rounded-xl shadow-3xs">
                  <div>
                    <h3 className="font-bold text-xs text-slate-900">Filter and Print Record logs</h3>
                    <p className="text-slate-500 text-[11px]">Generate auditable spreadsheets matching local data collection guidelines.</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button 
                      onClick={() => triggerPrint()}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-3.5 py-2 rounded transition-all cursor-pointer flex items-center gap-1.5 shadow-3xs"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Print PDF Report</span>
                    </button>
                    <button 
                      onClick={() => triggerExport("CSV")}
                      className="bg-white hover:bg-slate-50 border text-slate-700 font-semibold text-xs px-3.5 py-2 rounded transition-all cursor-pointer flex items-center gap-1.5 shadow-3xs"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Export CSV Spreadsheet</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white border rounded-xl shadow-xs overflow-hidden">
                  <div className="p-4 border-b bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-xs font-bold text-slate-700">Filter parameters</span>
                    </div>

                    <div className="flex gap-2">
                      <select 
                        className="border text-xs rounded bg-white p-1.5 text-slate-700 font-medium focus:outline-none"
                        value={reportTypeFilter}
                        onChange={(e) => setReportTypeFilter(e.target.value)}
                      >
                        <option value="All">All Categories</option>
                        <option value="Academic">Academic Counseling</option>
                        <option value="Career">Career Guidance</option>
                        <option value="Personal">Personal Development</option>
                        <option value="Family">Family Circle Concerns</option>
                        <option value="Mental Health">Mental Health Focus</option>
                      </select>

                      <input 
                        type="text" 
                        placeholder="Search student or code..."
                        className="border text-xs rounded px-3 py-1.5 bg-white focus:outline-none"
                        value={reportSearchTerm}
                        onChange={(e) => setReportSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600 font-sans">
                      <thead className="bg-slate-50/80 font-bold text-[10px] text-slate-500 uppercase tracking-wider border-b">
                        <tr>
                          <th className="py-3 px-5">Record ID</th>
                          <th className="py-3 px-5">Student / Citizen Name</th>
                          <th className="py-3 px-5">Counseling Category</th>
                          <th className="py-3 px-5">Managing Officer</th>
                          <th className="py-3 px-5">Session Date</th>
                          <th className="py-3 px-5">Duration</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y text-slate-700">
                        {records
                          .filter(r => {
                            const matchesCategory = reportTypeFilter === "All" || r.counselingType === reportTypeFilter;
                            const matchesTerm = r.clientName.toLowerCase().includes(reportSearchTerm.toLowerCase()) || r.id.toLowerCase().includes(reportSearchTerm.toLowerCase());
                            return matchesCategory && matchesTerm;
                          })
                          .map((rec) => (
                            <tr key={rec.id} className="hover:bg-slate-50 font-sans">
                              <td className="py-3 px-5 font-mono text-[11px] font-bold text-slate-400">{rec.id}</td>
                              <td className="py-3 px-5 font-semibold text-slate-800">{rec.clientName}</td>
                              <td className="py-3 px-5">
                                <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase bg-emerald-50 text-emerald-800 border border-emerald-100">
                                  {rec.counselingType}
                                </span>
                              </td>
                              <td className="py-3 px-5 text-slate-550">{rec.counselorName}</td>
                              <td className="py-3 px-5 text-slate-500 font-mono text-[11px]">{rec.sessionDate}</td>
                              <td className="py-3 px-5 font-mono text-[11px]">{rec.durationMinutes} mins</td>
                            </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* REPORTS SUB-TAB 2: APPOINTMENT REPORTS */}
            {reportsSubTab === "appointments" && (
              <div className="bg-white border rounded-xl overflow-hidden shadow-xs">
                <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-bold text-xs text-slate-900">Historical Appointment Records Directory</h3>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded font-mono font-bold">
                    Total: {appointments.length} Appointments
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="bg-slate-50 text-[10px] text-slate-500 uppercase font-bold border-b">
                      <tr>
                        <th className="py-3 px-5">Appointment ID</th>
                        <th className="py-3 px-5">Resident Name</th>
                        <th className="py-3 px-5">Scheduled Date & Slot</th>
                        <th className="py-3 px-5">Counselor Assigned</th>
                        <th className="py-3 px-5">Concern category</th>
                        <th className="py-3 px-5">Status Registry</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-slate-700">
                      {appointments.map((appt) => (
                        <tr key={appt.id} className="hover:bg-slate-50">
                          <td className="py-3 px-5 font-mono text-[11px] font-bold text-slate-400">{appt.id}</td>
                          <td className="py-3 px-5 font-semibold text-slate-800">{appt.clientName}</td>
                          <td className="py-3 px-5">
                            <div className="font-mono text-[11px] font-semibold text-slate-850">{appt.date}</div>
                            <div className="text-[10px] text-zinc-500 font-mono">{appt.timeSlot}</div>
                          </td>
                          <td className="py-3 px-5 text-slate-550">{appt.counselorName}</td>
                          <td className="py-3 px-5 uppercase text-[10px] font-bold text-slate-700">{appt.concernType}</td>
                          <td className="py-3 px-5">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                              appt.status === "Approved" ? "bg-emerald-50 text-emerald-800 border border-emerald-100" :
                              appt.status === "Pending" ? "bg-amber-50 text-amber-800 border border-amber-100" :
                              "bg-slate-50 text-slate-500 border"
                            }`}>
                              {appt.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* REPORTS SUB-TAB 3: CLIENT STATISTICS (COPING DONUT) */}
            {reportsSubTab === "client-stats" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border rounded-xl p-5 shadow-xs">
                  <h4 className="font-bold text-xs text-slate-900 border-b pb-2 mb-4">Coping Focus Distribution</h4>
                  
                  <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4">
                    <svg className="w-32 h-32 transform -rotate-90 shrink-0">
                      <circle cx="64" cy="64" r="44" fill="transparent" stroke="#f1f5f9" strokeWidth="15" />
                      {/* Academic: 40% */}
                      <circle cx="64" cy="64" r="44" fill="transparent" stroke="#047857" strokeWidth="15" strokeDasharray="276" strokeDashoffset="110" />
                      {/* Mental Health: 30% */}
                      <circle cx="64" cy="64" r="44" fill="transparent" stroke="#0e7490" strokeWidth="15" strokeDasharray="276" strokeDashoffset="193" style={{ transform: "rotate(144deg)", transformOrigin: "64px 64px" }} />
                      {/* Family: 20% */}
                      <circle cx="64" cy="64" r="44" fill="transparent" stroke="#0284c7" strokeWidth="15" strokeDasharray="276" strokeDashoffset="220" style={{ transform: "rotate(252deg)", transformOrigin: "64px 64px" }} />
                      {/* Careers: 10% */}
                      <circle cx="64" cy="64" r="44" fill="transparent" stroke="#d97706" strokeWidth="15" strokeDasharray="276" strokeDashoffset="248" style={{ transform: "rotate(324deg)", transformOrigin: "64px 64px" }} />
                    </svg>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-emerald-700 rounded-sm" />
                        <span className="text-slate-600 font-medium">Academic Stress (40%)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-cyan-700 rounded-sm" />
                        <span className="text-slate-600 font-medium">Anxiety & Well-being (30%)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-sky-600 rounded-sm" />
                        <span className="text-slate-600 font-medium">Family & Relationships (20%)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-amber-600 rounded-sm" />
                        <span className="text-slate-600 font-medium">Career Guidance (10%)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border rounded-xl p-5 shadow-xs">
                  <h4 className="font-bold text-xs text-slate-900 border-b pb-2 mb-4">Coping Case Volume Breakdown</h4>
                  <div className="space-y-4 text-xs">
                    {[
                      { label: "Academic Guidance Tasks", count: "32 Cases", progress: "w-2/5", color: "bg-emerald-700" },
                      { label: "Clinical Well-being Logs", count: "24 Cases", progress: "w-1/4", color: "bg-cyan-700" },
                      { label: "Family Relationship Consultation", count: "16 Cases", progress: "w-1/5", color: "bg-sky-600" },
                      { label: "Vocational & Career Profiling", count: "8 Cases", progress: "w-1/12", color: "bg-amber-600" },
                    ].map((item, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex justify-between items-center text-slate-700 font-semibold">
                          <span>{item.label}</span>
                          <span className="font-mono text-slate-900">{item.count}</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${item.color} ${item.progress}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
          </div>
        )}

        {/* ========================================================= */}
        {/* ADMINISTRATION HUB & ACCOUNTS DIRECTORY                    */}
        {/* ========================================================= */}
        {activeAdminTab === "administration" && (
          <div className="space-y-6 animate-fade-in text-slate-800 font-sans">
            <div className="border-b pb-4">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Administrative Control panel
              </h1>
              <p className="text-slate-500 text-xs mt-1">
                Manage counselor officer privileges, review automated security logs, and audit credentials. Only authorized officers can operate this terminal.
              </p>
            </div>

            {/* Sub-tab navigation selectors */}
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg max-w-max border">
              {[
                { id: "access", label: "User Access Directory" },
                { id: "alerts", label: "System Alerts Log" },
                { id: "roles", label: "Role Permissions & Policies" },
              ].map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setAdminSubTab(sub.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-all cursor-pointer ${adminSubTab === sub.id ? "bg-white text-slate-900 shadow-3xs" : "text-slate-500 hover:text-slate-800"}`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* ADMIN SUB-TAB 1: USER ACCESS DIRECTORY */}
            {adminSubTab === "access" && (
              <div className="bg-white border rounded-xl overflow-hidden shadow-xs">
                <div className="p-4 border-b flex justify-between items-center bg-slate-50/50">
                  <span className="font-semibold text-slate-900 text-xs">Active Enrolled Profiles on Database</span>
                  <span className="text-slate-500 text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border">
                    Total Enrolled: {systemUsers.length} profiles
                  </span>
                </div>

                {isUsersLoading ? (
                  <div className="p-8 text-center text-slate-400">
                    <div className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mx-auto mb-1" />
                    <p className="text-xs">Connecting database...</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-600">
                      <thead className="bg-slate-50 text-[10px] text-slate-400 uppercase tracking-widest font-bold border-b">
                        <tr>
                          <th className="py-3 px-5">ID Code</th>
                          <th className="py-3 px-5">Full Name</th>
                          <th className="py-3 px-5">Email Address</th>
                          <th className="py-3 px-5">Contact Number</th>
                          <th className="py-3 px-5">Access Role Option</th>
                          <th className="py-3 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y font-sans">
                        {systemUsers.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/50">
                            <td className="py-3 px-5 font-mono text-[11px] text-slate-400">{p.id}</td>
                            <td className="py-3 px-5 font-semibold text-slate-900">{p.fullName || p.full_name}</td>
                            <td className="py-3 px-5 text-slate-650">{p.email}</td>
                            <td className="py-3 px-5 text-slate-500 font-mono text-[11.5px]">{p.phone}</td>
                            <td className="py-3 px-5">
                              <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase ${p.role === "Admin" ? "bg-emerald-50 text-emerald-800" : "bg-sky-50 text-sky-850"}`}>
                                {p.role}
                              </span>
                            </td>
                            <td className="py-3 px-5 text-right space-x-2">
                              <button 
                                onClick={() => handleUpdateRole(p.id, p.role)}
                                className="text-[11px] text-emerald-700 hover:underline font-semibold cursor-pointer"
                              >
                                Toggle Role
                              </button>
                              <button 
                                onClick={() => handleDeleteUser(p.id)}
                                className="text-[11px] text-rose-650 hover:underline font-medium cursor-pointer"
                              >
                                Revoke Account
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ADMIN SUB-TAB 2: SYSTEM ALERTS LOG & AUDIT LOGS */}
            {adminSubTab === "alerts" && (
              <div className="bg-white border rounded-xl p-4 shadow-xs space-y-4 divide-y">
                {[
                  { time: "2 hours ago", type: "Client Registration Sync", desc: "Juan Dela Cruz synchronized details with production credentials successfully.", target: "User ID: sub-client-23" },
                  { time: "4 hours ago", type: "Reminder Trigger Alarm", desc: "Follow-up due date reminder generated automatically regarding resuming study schedules.", target: "Reminder ID: rem-2" },
                  { time: "1 day ago", type: "Announcements Board Synced", desc: "New announcement broadcasted successfully to all 84 citizen dashboard profiles.", target: "Bulk: awareness" },
                  { time: "3 days ago", type: "Supabase Connection Verification", desc: "Successfully validated relational table indexes and transactional cascades with central API.", target: "Connector Engine: core-sql" },
                ].map((notif, idx) => (
                  <div key={idx} className="flex gap-3 items-start pt-3.5 first:pt-0">
                    <div className="p-1.5 bg-emerald-50 text-emerald-700 rounded-sm mt-0.5 shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-xs text-slate-800">{notif.type}</span>
                        <span className="text-[9px] bg-slate-100 text-slate-500 font-mono px-1.5 py-0.5 rounded">{notif.time}</span>
                      </div>
                      <p className="text-slate-500 text-xs leading-relaxed">{notif.desc}</p>
                      <div className="text-[10px] text-slate-400 font-mono">Scope Target: {notif.target}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ADMIN SUB-TAB 3: POLICY MATRIX DETAILS */}
            {adminSubTab === "roles" && (
              <div className="bg-white border p-5 rounded-xl shadow-xs space-y-4">
                <h3 className="font-bold text-xs text-slate-900 border-b pb-2">Institutional Role Mapping Policies</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-slate-650">
                  <div className="space-y-2">
                    <span className="font-bold text-slate-905 block">Counselor Officer Rules / Admin</span>
                    <p>Officers maintain complete administrative oversight. They possess the capacity to authorize appointments, append client counseling records, broadcast municipal bulletin announcements, respond to direct consultations, and verify security protocols.</p>
                  </div>
                  <div className="space-y-2">
                    <span className="font-bold text-slate-905 block">General Resident Role / Citizen</span>
                    <p>Citizens have standard visual layouts. They are authorized to schedule mental health consultations, manage personal schedules, read published community advisory bulletins, and send confidential consultation message inquiries.</p>
                  </div>
                </div>
              </div>
            )}
            
          </div>
        )}

      </main>
    </div>
  );
}
