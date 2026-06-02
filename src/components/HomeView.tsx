import React, { useState, useEffect } from "react";
import { 
  Heart, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Users, 
  ShieldCheck, 
  Sparkles, 
  ChevronRight, 
  FolderHeart, 
  Lock, 
  UserPlus, 
  CheckCircle2, 
  Megaphone,
  Briefcase,
  HelpCircle
} from "lucide-react";
import { User, CounselingType, Announcement } from "../types";

interface HomeViewProps {
  onLoginSuccess: (user: User) => void;
  initialTab?: string;
}

export default function HomeView({ onLoginSuccess, initialTab = "home" }: HomeViewProps) {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  
  // Public Announcements State
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  // Registration Form States
  const [regRole, setRegRole] = useState<"User" | "Admin">("User");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Contact Form States
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);
  const [isSubmittingInquiry, setIsSubmittingInquiry] = useState(false);
  const [contactError, setContactError] = useState("");

  // Fetch Public announcements on load
  useEffect(() => {
    fetch("/api/announcements")
      .then((res) => res.json())
      .then((data) => setAnnouncements(data))
      .catch((err) => console.error("Error fetching announcements:", err));
  }, []);

  // Sync tab state to top prop if updated from outward calls
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Handle User/Admin logins
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginEmail || !loginPassword) {
      setLoginError("Please enter your email and password credentials.");
      return;
    }
    
    setIsLoggingIn(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      
      const data = await response.json();
      if (!response.ok) {
        setLoginError(data.error || "Authentication failed. Incorrect email or password.");
      } else {
        onLoginSuccess(data.user);
      }
    } catch (err) {
      setLoginError("An unexpected system exception occurred. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Quick fill credential macros for demonstration testing (fr-03 and fr-11)
  const fillCredentials = (type: "user" | "admin") => {
    setLoginError("");
    if (type === "admin") {
      setLoginEmail("admin@therapath.com");
      setLoginPassword("admin123");
    } else {
      setLoginEmail("juan@example.com");
      setLoginPassword("user123");
    }
  };

  // Handle user-registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    setRegSuccess(false);

    if (!regName || !regName.trim() || !regEmail || !regEmail.trim() || !regPhone || !regPhone.trim() || !regPassword || !regConfirmPassword) {
      setRegError("Please complete all fields to create an account.");
      return;
    }

    if (regName.trim().length < 3) {
      setRegError("Full Name must be at least 3 characters.");
      return;
    }

    if (/<[a-z/][\s\S]*>/i.test(regName)) {
      setRegError("Full Name cannot contain HTML tags or script elements.");
      return;
    }

    // Robust email format check structure
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(regEmail.trim())) {
      setRegError("Please enter a valid email address structure (e.g. user@domain.com)");
      return;
    }

    // Password strength rules
    const hasUppercase = /[A-Z]/.test(regPassword);
    const hasLowercase = /[a-z]/.test(regPassword);
    const hasNumber = /[0-9]/.test(regPassword);

    if (regPassword.length < 8) {
      setRegError("Password must be at least 8 characters in length.");
      return;
    }

    if (!hasUppercase || !hasLowercase || !hasNumber) {
      setRegError("Password must contain at least one uppercase letter, one lowercase letter, and one number.");
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords do not match.");
      return;
    }

    setIsRegistering(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: regName,
          email: regEmail,
          phone: regPhone,
          role: regRole,
          password: regPassword
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setRegError(data.error || "Failed to create account. Please check inputs.");
      } else {
        setRegSuccess(true);
        // Clear inputs on success
        setRegName("");
        setRegEmail("");
        setRegPhone("");
        setRegPassword("");
        setRegConfirmPassword("");
        // Redirect to Login after 2 seconds
        setTimeout(() => {
          setActiveTab("login");
          setRegSuccess(false);
        }, 1500);
      }
    } catch (err) {
      setRegError("Could not execute account registration. Try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  // Submit Contact Form Inquiries
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError("");
    setContactSuccess(false);

    if (!contactName || !contactEmail || !contactSubject || !contactMessage) {
      setContactError("Please fill out all required fields.");
      return;
    }

    if (!contactEmail.includes("@")) {
      setContactError("Please specify a valid contact email address.");
      return;
    }

    setIsSubmittingInquiry(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: contactName,
          email: contactEmail,
          subject: contactSubject,
          message: contactMessage,
          isAnonymous: false
        })
      });

      if (!response.ok) {
        const data = await response.json();
        setContactError(data.error || "Unable to submit inquiry.");
      } else {
        setContactSuccess(true);
        setContactName("");
        setContactEmail("");
        setContactSubject("");
        setContactMessage("");
      }
    } catch (err) {
      setContactError("An unexpected error occurred sending your message.");
    } finally {
      setIsSubmittingInquiry(false);
    }
  };

  const filteredAnnouncements = selectedCategory === "All"
    ? announcements
    : announcements.filter(a => a.category === selectedCategory);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      
      {/* Dynamic Header Navbar (V. Functional Requirements: Navigation Bar) */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          
          {/* Logo Redirects to Home */}
          <button 
            id="logo-button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2 text-emerald-700 hover:opacity-90 font-display font-bold text-2xl tracking-tight pr-4 cursor-pointer"
          >
            <div className="p-1.5 bg-emerald-100 rounded-lg text-emerald-600">
              <Heart className="w-6 h-6 fill-emerald-600" />
            </div>
            <span>TheraPath</span>
            <span className="text-xs bg-slate-100 text-slate-600 font-mono py-0.5 px-2 rounded-full font-medium ml-2 uppercase tracking-widest hidden sm:inline-block">
              Sta. Ana
            </span>
          </button>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              id="nav-home"
              onClick={() => setActiveTab("home")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${activeTab === "home" ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-100"}`}
            >
              Home
            </button>
            <button
              id="nav-about"
              onClick={() => { setActiveTab("about"); window.scrollTo(0, 0); }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${activeTab === "about" ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-100"}`}
            >
              About the Program
            </button>
            <button
              id="nav-announcements"
              onClick={() => { setActiveTab("announcements"); window.scrollTo(0, 0); }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${activeTab === "announcements" ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-100"}`}
            >
              Announcements
            </button>
            <button
              id="nav-contact"
              onClick={() => { setActiveTab("contact"); window.scrollTo(0, 0); }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${activeTab === "contact" ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-100"}`}
            >
              Contact Us
            </button>
          </nav>

          {/* Authentized Trigger Call-to-Actions */}
          <div className="flex items-center gap-3">
            <button
              id="header-login"
              onClick={() => setActiveTab("login")}
              className="text-slate-600 hover:text-emerald-700 px-3.5 py-2 text-sm font-medium cursor-pointer"
            >
              Login
            </button>
            <button
              id="header-register"
              onClick={() => setActiveTab("register")}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm px-4 py-2 rounded-lg cursor-pointer transition-all shadow-sm flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Get Started</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow">
        
        {/* ========================================================= */}
        {/* TAB 1: HOME VIEW                                          */}
        {/* ========================================================= */}
        {activeTab === "home" && (
          <div className="animate-fade-in">
            {/* HERO SEGMENT WITH INTEGRATED FAMILIES & CHILDREN WELCOMING SECTION */}
            <section className="bg-gradient-to-br from-emerald-950 via-emerald-910 to-teal-950 text-white py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15),transparent_40%)] pointer-events-none" />
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
                
                {/* Left Side: Welcome Text and CTAs */}
                <div className="lg:col-span-7 flex flex-col items-start text-left">
                  <div className="inline-flex items-center gap-2 bg-emerald-800/50 border border-emerald-500/20 px-4 py-1.5 rounded-full mb-6">
                    <Sparkles className="w-4 h-4 text-emerald-300" />
                    <span className="text-sm font-medium font-mono tracking-wide text-emerald-200">
                      Barangay Sta. Ana, Taytay, Rizal — Community Care Hub
                    </span>
                  </div>
                  
                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight mb-6 text-slate-100 leading-tight">
                    Your Path to <span className="text-emerald-400">Personal Growth</span>
                  </h1>
                  
                  <p className="text-lg text-slate-300/90 mb-8 max-w-xl leading-relaxed font-light">
                    Professional, fully secure mental health support and dedicated educational guidance tailored to the needs of Taytay residents. Totally free, secure, and completely confidential.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                    <button
                      id="hero-book-now"
                      onClick={() => setActiveTab("register")}
                      className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all w-full sm:w-auto text-center cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Book an Appointment Now</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <button
                      id="hero-learn-more"
                      onClick={() => setActiveTab("about")}
                      className="bg-white/10 hover:bg-white/15 border border-white/20 text-white font-medium px-8 py-3.5 rounded-xl transition-all w-full sm:w-auto text-center cursor-pointer"
                    >
                      Learn Corporate Program
                    </button>
                  </div>
                </div>

                {/* Right Side: Real Photography of Barangay counseling and community integration */}
                <div className="lg:col-span-5 flex justify-center">
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl max-w-md w-full border border-white/10 group">
                    <img 
                      src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=600"
                      referrerPolicy="no-referrer"
                      alt="Barangay Sta. Ana Counseling Support"
                      className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent flex flex-col justify-end p-6">
                      <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase bg-emerald-950/80 border border-emerald-500/20 px-2.5 py-1 rounded w-fit mb-2">
                        Weekly Care Assembly Circle
                      </span>
                      <h4 className="font-bold text-white text-lg font-display">Barangay Sta. Ana Wellness Hub</h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        Supporting over 120+ local families with real human connection and certified clinical guidance.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </section>

            {/* "WHY CHOOSE THERAPATH?" SECTION */}
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold font-display text-slate-900 tracking-tight sm:text-4xl mb-4">
                  Why Choose TheraPath?
                </h2>
                <p className="text-slate-500 max-w-2xl mx-auto text-base">
                  We provide comprehensive counseling services designed to empower your journey towards holistic success, emotional support, and emotional well-being.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                
                <div className="bg-white border p-6 rounded-2xl shadow-xs hover:shadow-md transition-shadow">
                  <div className="p-3 bg-emerald-100 text-emerald-700 w-fit rounded-xl mb-4">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Easy Scheduling</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Book appointments at your convenience with our intuitive scheduling calendar interface. Focus on your progress while we manage slots.
                  </p>
                </div>

                <div className="bg-white border p-6 rounded-2xl shadow-xs hover:shadow-md transition-shadow">
                  <div className="p-3 bg-emerald-100 text-emerald-700 w-fit rounded-xl mb-4">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Confidential & Secure</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Your personal sessions and counseling transcripts remain strictly private, protected with top security controls and anonymous choices.
                  </p>
                </div>

                <div className="bg-white border p-6 rounded-2xl shadow-xs hover:shadow-md transition-shadow">
                  <div className="p-3 bg-emerald-100 text-emerald-700 w-fit rounded-xl mb-4">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Professional Counselors</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Work directly with highly passionate, certified, and experienced guidance counselors dedicated to listening and assisting.
                  </p>
                </div>

                <div className="bg-white border p-6 rounded-2xl shadow-xs hover:shadow-md transition-shadow">
                  <div className="p-3 bg-emerald-100 text-emerald-700 w-fit rounded-xl mb-4">
                    <FolderHeart className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Holistic Support</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    Access individual session archives, customized care checklists, crisis guidelines, and community education in one single place.
                  </p>
                </div>
              </div>
            </section>

            {/* SERVICES PORTFOLIO & CTA SECTION */}
            <section className="bg-slate-100 py-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                
                <div>
                  <h2 className="text-3xl font-bold font-display text-slate-900 tracking-tight sm:text-4xl mb-6">
                    Our Services
                  </h2>
                  <p className="text-slate-500 mb-8 text-base">
                    We offer a wide range of counseling sessions structured to support the diverse academic, occupational, and personal aspirations of Barangay members:
                  </p>

                  <div className="space-y-4">
                    {[
                      { title: "Academic Counseling", desc: "For students dealing with cognitive review, exam stress, and time planning constraints." },
                      { title: "Career Guidance", desc: "Find mapping resources, job prep exercises, and diagnostic career assessments." },
                      { title: "Personal Development", desc: "Equip your baseline coping tools, boost positive self-regard, and build stress margins." },
                      { title: "Group Counseling", desc: "Join structured interactive focus assemblies of shared community wellness support." },
                      { title: "Crisis Intervention & Emergency Consults", desc: "Empathetic immediate safety resolution for critical situations." },
                      { title: "Anonymous Sessions", desc: "Consult fully anonymously without exposing private identities if you seek extra privacy." }
                    ].map((svc, i) => (
                      <div key={i} className="flex gap-3 items-start">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-slate-800 text-sm">{svc.title}</h4>
                          <p className="text-slate-500 text-xs">{svc.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-8 rounded-2xl border shadow-sm">
                  <h3 className="text-2xl font-bold font-display text-slate-900 mb-4">
                    Ready to Get Started?
                  </h3>
                  <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                    Join thousands of students and barangay residents who have benefited from structured mental counseling support. Take the next critical step for your lifestyle wellness today.
                  </p>
                  
                  <div className="space-y-3">
                    <button
                      id="cta-create-account"
                      onClick={() => setActiveTab("register")}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-xl transition-all shadow-sm cursor-pointer"
                    >
                      Create Free Account
                    </button>
                    <button
                      id="cta-sign-in"
                      onClick={() => setActiveTab("login")}
                      className="w-full border hover:bg-slate-50 text-slate-700 font-medium py-3 rounded-xl transition-all cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* COMMUNITY MENTAL HEALTH & FILIPINO BANNER — REDESIGNED WITH ATTRACTIVE INFO CARDS AND GRAPHICS */}
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-white">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold font-display text-slate-950 tracking-tight mb-3">
                  Community Mental Health Integration
                </h2>
                <p className="text-emerald-700 font-semibold text-base italic max-w-2xl mx-auto">
                  "Sumusuporta sa mental wellness ng ating komunidad sa pamamagitan ng accessible na group activities para sa lahat ng edad."
                </p>
                <p className="text-slate-500 text-xs max-w-xl mx-auto mt-2 leading-relaxed">
                  Accessible, highly supportive group assemblies designed to address the unique family, personal, and developmental phases within Barangay Sta. Ana.
                </p>
              </div>

              {/* Enhanced Interactive Info Card Layout */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto pr-2 pl-2">
                
                {/* Card 1: Sta. Ana Hub / Youth Focus Assembly */}
                <div className="bg-slate-50 border border-slate-100 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
                  <div className="p-6">
                    <div className="h-44 w-full rounded-2xl overflow-hidden mb-6 border border-slate-200">
                      <img 
                        src="https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&q=80&w=600"
                        alt="Youth Focus Assembly"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-600 font-bold block mb-1">
                      Sta. Ana Assembly Hub
                    </span>
                    <h3 className="font-bold text-slate-900 text-xl font-display mb-3">
                      Youth Focus Assembly
                    </h3>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Structured focus sessions assisting teens and young adults build strong lifestyle margins, overcome educational anxieties, and experience active supportive listening.
                    </p>
                  </div>
                  <div className="py-4 px-6 border-t border-slate-100 bg-slate-100/50 flex items-center text-[11px] font-bold text-slate-500">
                    <span>📅 Saturdays, 10:00 AM</span>
                  </div>
                </div>

                {/* Card 2: Private Consults / One-on-One Empathy */}
                <div className="bg-slate-50 border border-slate-100 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
                  <div className="p-6">
                    <div className="h-44 w-full rounded-2xl overflow-hidden mb-6 border border-slate-200">
                      <img 
                        src="https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&q=80&w=600"
                        alt="One-on-One Empathy Space"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-teal-600 font-bold block mb-1">
                      Private Consultations
                    </span>
                    <h3 className="font-bold text-slate-900 text-xl font-display mb-3">
                      One-on-One Empathy Space
                    </h3>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Experience professional confidential support during customized individual therapeutic sessions. Work with certified specialists to untangle long-term anxieties.
                    </p>
                  </div>
                  <div className="py-4 px-6 border-t border-slate-100 bg-slate-100/50 flex items-center text-[11px] font-bold text-slate-500">
                    <span>📅 Scheduled appointments</span>
                  </div>
                </div>

                {/* Card 3: Family Healing / Parental Counseling Forums */}
                <div className="bg-slate-50 border border-slate-100 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between">
                  <div className="p-6">
                    <div className="h-44 w-full rounded-2xl overflow-hidden mb-6 border border-slate-200">
                      <img 
                        src="https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80&w=600"
                        alt="Parental Counseling Forums"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-sky-600 font-bold block mb-1">
                      Family Resilience
                    </span>
                    <h3 className="font-bold text-slate-900 text-xl font-display mb-3">
                      Parental Counseling Forums
                    </h3>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Dedicated safe space for mothers, fathers, and guardians. Discuss boundary management, parenting stressors, and child growth coordination processes together.
                    </p>
                  </div>
                  <div className="py-4 px-6 border-t border-slate-100 bg-slate-100/50 flex items-center text-[11px] font-bold text-slate-500">
                    <span>📅 Monthly Wed Circles</span>
                  </div>
                </div>

              </div>
            </section>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: ABOUT PAGE                                        */}
        {/* ========================================================= */}
        {activeTab === "about" && (
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-in text-slate-800 font-sans">
            <div className="text-center mb-16">
              <span className="text-xs uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 font-bold font-mono">
                Guidance & Mental Wellness Office
              </span>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-950 mt-4 mb-4 font-display">
                About TheraPath
              </h1>
              <p className="text-slate-650 text-base md:text-lg leading-relaxed max-w-3xl mx-auto">
                Providing comprehensive guidance counseling and occupational pathways coaching that empower Barangay Sta. Ana community members to achieve their academic, vocational, and personal aspirations.
              </p>
            </div>

            {/* MISSION & VISION BENTO CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
              <div className="bg-white p-10 rounded-3xl border-t-4 border-emerald-600 border border-slate-150 shadow-sm relative overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <span className="text-[10px] font-mono font-bold text-emerald-750 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded">Our Mandate</span>
                  <h3 className="text-2xl font-bold font-display mt-3 mb-4 text-slate-900">Our Mission</h3>
                  <p className="text-slate-600 text-sm leading-relaxed font-sans">
                    To establish an accessible, safe, and premium digital space for holistic guidance services within Barangay Sta. Ana, promoting mental wellness and ensuring no resident hesitates to approach therapeutic help due to stigma or organizational inefficiencies. We strive to bring counseling support straight to the grassroots level.
                  </p>
                </div>
                <div className="mt-8 text-[11px] text-slate-450 font-mono font-bold tracking-wider border-t pt-4">ESTABLISHED 2026 • BARANGAY STA. ANA HUB</div>
              </div>

              <div className="bg-white p-10 rounded-3xl border-t-4 border-teal-600 border border-slate-150 shadow-sm relative overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow">
                <div>
                  <span className="text-[10px] font-mono font-bold text-teal-700 uppercase tracking-widest bg-teal-50 px-2 py-0.5 rounded">Our Future</span>
                  <h3 className="text-2xl font-bold font-display mt-3 mb-4 text-slate-900">Our Vision</h3>
                  <p className="text-slate-600 text-sm leading-relaxed font-sans">
                    We envision a thriving, mentally robust, and highly supportive Barangay Sta. Ana community where mental health awareness and career-oriented development are seamlessly integrated. We aim to become the benchmark model for municipal guidance frameworks across Taytay, Rizal, driven by high-trust clinical security.
                  </p>
                </div>
                <div className="mt-8 text-[11px] text-slate-450 font-mono font-bold tracking-wider border-t pt-4">SECURE PORTAL SCHEMA • MULTI-USER DIRECTORY</div>
              </div>
            </div>

            {/* OUR IMPACT STATISTICS */}
            <section className="bg-slate-900 text-white p-10 md:p-14 rounded-3xl mb-20 text-center grid grid-cols-2 md:grid-cols-4 gap-8 relative overflow-hidden border border-slate-850 shadow-sm">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_40%)] pointer-events-none" />
              <div className="relative z-10 flex flex-col justify-center items-center">
                <h3 className="text-4xl sm:text-5xl font-extrabold text-emerald-400 font-display tracking-tight">5,000+</h3>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-2.5 font-mono font-bold">Residents Served</p>
                <div className="text-[10px] text-slate-500 mt-1">Holistic help & mapping</div>
              </div>
              <div className="relative z-10 border-l border-slate-800/80 px-4 flex flex-col justify-center items-center">
                <h3 className="text-4xl sm:text-5xl font-extrabold text-emerald-400 font-display tracking-tight">15+</h3>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-2.5 font-mono font-bold">Years Experience</p>
                <div className="text-[10px] text-slate-500 mt-1">Certified therapist support</div>
              </div>
              <div className="relative z-10 border-t border-slate-800/80 md:border-t-0 md:border-l md:border-slate-800/80 pt-4 md:pt-0 px-4 flex flex-col justify-center items-center">
                <h3 className="text-4xl sm:text-5xl font-extrabold text-emerald-400 font-display tracking-tight">98%</h3>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-2.5 font-mono font-bold">Satisfaction Rate</p>
                <div className="text-[10px] text-slate-500 mt-1">Peer & resident feedback</div>
              </div>
              <div className="relative z-10 border-l border-slate-800/80 px-4 flex flex-col justify-center items-center">
                <h3 className="text-4xl sm:text-5xl font-extrabold text-emerald-400 font-display tracking-tight">24/7</h3>
                <p className="text-xs text-slate-400 uppercase tracking-widest mt-2.5 font-mono font-bold">Crisis Support</p>
                <div className="text-[10px] text-slate-500 mt-1">Helplines & immediate aid</div>
              </div>
            </section>

            {/* OUR CORE VALUES */}
            <section className="mb-20">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold font-display text-slate-950">
                  Our Core Pillars of Care
                </h2>
                <p className="text-slate-500 text-xs mt-1 max-w-xl mx-auto">
                  Every counseling dynamic and program matrix is built upon core human-centric values designed to secure professional outcomes.
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  { title: "Compassion", desc: "We approach every individual client with warm empathy, complete dignity, and genuine care for their wellbeing.", icon: Heart },
                  { title: "Confidentiality", desc: "Your counseling records and session transcripts are protected with absolute institutional secrecy and restricted role limits.", icon: ShieldCheck },
                  { title: "Inclusivity", desc: "We support community members from all pathways, age frames, background orientations, and educational baselines.", icon: Users },
                  { title: "Excellence", desc: "Our certified counselor team adheres strictly to highly refined code metrics and empirical psychological protocols.", icon: Sparkles }
                ].map((val, i) => (
                  <div key={i} className="bg-white border rounded-2xl p-8 text-center hover:shadow-md transition-shadow">
                    <div className="p-3 bg-emerald-50 text-emerald-700 w-fit rounded-2xl mx-auto mb-4 border border-emerald-100/50">
                      <val.icon className="w-6 h-6 animate-pulse" />
                    </div>
                    <h4 className="font-bold text-slate-900 mb-2 font-display text-lg">{val.title}</h4>
                    <p className="text-slate-500 text-xs leading-relaxed">{val.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* MEET THE TEAM ROSTER */}
            <section className="mb-8">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold font-display text-slate-950">
                  Meet the Professional Counselor Board
                </h2>
                <p className="text-slate-505 text-xs mt-1 max-w-xl mx-auto">
                  A team of highly qualified practitioners, clinical specialists, and occupational advisors committed to delivering high-integrity support.
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                <div className="bg-white border hover:border-emerald-500/30 rounded-3xl p-8 flex flex-col items-center text-center transition-all duration-350 hover:shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-emerald-600" />
                  <img 
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300&h=300"
                    alt="Dr. Aliyah Felipe"
                    referrerPolicy="no-referrer"
                    className="w-28 h-28 object-cover rounded-full border border-emerald-100 mb-6 shadow-xs group-hover:scale-105 transition-transform duration-300"
                  />
                  <h4 className="font-bold font-display text-xl text-slate-900 mb-1">Dr. Aliyah Felipe</h4>
                  <span className="text-xs text-emerald-700 font-mono font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-150">
                    Chief Counseling Psychologist
                  </span>
                  <p className="text-slate-500 text-xs mt-4 italic leading-relaxed">
                    Ph.D. in Counseling Psychology from UP Diliman. Over 10 years guiding high school systems, student development patterns, and active cognitive behavioral stress management models.
                  </p>
                </div>

                <div className="bg-white border hover:border-teal-500/30 rounded-3xl p-8 flex flex-col items-center text-center transition-all duration-350 hover:shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-teal-600" />
                  <img 
                    src="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300&h=300"
                    alt="Dr. Erika Cruz"
                    referrerPolicy="no-referrer"
                    className="w-28 h-28 object-cover rounded-full border border-teal-100 mb-6 shadow-xs group-hover:scale-105 transition-transform duration-300"
                  />
                  <h4 className="font-bold font-display text-xl text-slate-900 mb-1">Dr. Erika Cruz</h4>
                  <span className="text-xs text-teal-700 font-mono font-bold bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-150">
                    Vocational Development Lead
                  </span>
                  <p className="text-slate-500 text-xs mt-4 italic leading-relaxed">
                    M.A. in Career Counseling & Placement. Certified facilitator of occupational inventory trackers, student placement options, and standardized municipal livelihood planning.
                  </p>
                </div>

                <div className="bg-white border hover:border-sky-500/30 rounded-3xl p-8 flex flex-col items-center text-center transition-all duration-350 hover:shadow-lg relative overflow-hidden group">
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-sky-600" />
                  <img 
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300&h=300"
                    alt="Dr. Ariel Ocampo"
                    referrerPolicy="no-referrer"
                    className="w-28 h-28 object-cover rounded-full border border-sky-100 mb-6 shadow-xs group-hover:scale-105 transition-transform duration-300"
                  />
                  <h4 className="font-bold font-display text-xl text-slate-900 mb-1">Dr. Ariel Ocampo</h4>
                  <span className="text-xs text-sky-700 font-mono font-bold bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-150 font-sans">
                    Crisis Mediation Specialist
                  </span>
                  <p className="text-slate-500 text-xs mt-4 italic leading-relaxed">
                    Psy.D. in Clinical Health Psychology. Specializes in rapid coping counseling, stress pattern relief, family support circles, and emotional resilience workshops.
                  </p>
                </div>

              </div>
            </section>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: ANNOUNCEMENTS VIEW (PUBLIC)                         */}
        {/* ========================================================= */}
        {activeTab === "announcements" && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 animate-fade-in text-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 flex items-center gap-2">
                  <Megaphone className="w-8 h-8 text-emerald-600" />
                  <span>Public Announcements</span>
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  Keep updated with latest mental health schedules, educational webinars, and programs.
                </p>
              </div>

              {/* Categorical Filtering Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 self-start">
                {["All", "Schedule", "Event", "Career", "Service"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${selectedCategory === cat ? "bg-emerald-600 text-white shadow-xs" : "bg-white border text-slate-600 hover:bg-slate-50"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* List announcements - Compact 3-Column Grid */}
            {filteredAnnouncements.length === 0 ? (
              <div className="bg-white border p-12 text-center rounded-lg">
                <HelpCircle className="w-10 h-10 text-slate-350 mx-auto mb-2" />
                <h3 className="font-bold text-slate-700 text-sm mb-1">No Announcements Found</h3>
                <p className="text-slate-500 text-xs">Please check back later or select a different filter category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAnnouncements.map((ann) => (
                  <div key={ann.id} className="bg-white border rounded-lg p-4 shadow-2xs hover:shadow-xs hover:border-slate-350 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center gap-2 mb-2">
                        <span className="text-[10px] bg-teal-50 text-teal-855 py-0.5 px-2 rounded border border-teal-100 font-bold uppercase tracking-wide">
                          {ann.category}
                        </span>
                        {ann.priorityLevel === "High" && (
                          <span className="text-[9px] font-bold bg-rose-50 text-rose-700 py-0.5 px-1.5 rounded uppercase font-mono tracking-wider animate-pulse">
                            High Priority
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 leading-snug">{ann.title}</h3>
                      <p className="text-slate-605 text-xs leading-relaxed mt-2 line-clamp-4" title={ann.description}>
                        {ann.description}
                      </p>
                    </div>

                    <div className="border-t border-slate-100 pt-2.5 mt-4 flex justify-between items-center text-[9.5px] text-slate-400">
                      <span>Posted: {new Date(ann.datePosted).toLocaleDateString()}</span>
                      <button
                        onClick={() => setSelectedAnnouncement(ann)}
                        className="text-teal-700 hover:text-teal-600 font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Read Detail</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Expand Details Modal Dialogue if triggered */}
            {selectedAnnouncement && (
              <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl border animate-scale-up relative">
                  <span className="text-xs text-emerald-700 font-mono uppercase tracking-wide">
                    {selectedAnnouncement.category} Bulletin
                  </span>
                  <h3 className="font-display font-bold text-slate-900 text-2xl mt-1 mb-4">
                    {selectedAnnouncement.title}
                  </h3>

                  <p className="text-slate-600 text-sm leading-relaxed mb-6 whitespace-pre-wrap">
                    {selectedAnnouncement.description}
                  </p>

                  <div className="bg-slate-50 p-4 rounded-xl space-y-2 mb-6">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Author Counselor:</span>
                      <span className="font-semibold text-slate-700">{selectedAnnouncement.adminName}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Date Posted:</span>
                      <span className="font-semibold text-slate-700">
                        {new Date(selectedAnnouncement.datePosted).toLocaleString()}
                      </span>
                    </div>
                    {selectedAnnouncement.expiryDate && (
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Expires On:</span>
                        <span className="font-semibold text-slate-700 text-rose-700">
                          {selectedAnnouncement.expiryDate}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedAnnouncement(null)}
                    className="w-full bg-slate-150 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg font-medium text-sm transition-colors cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: CONTACT US WITH INTERACTIVE MAP                   */}
        {/* ========================================================= */}
        {activeTab === "contact" && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 animate-fade-in text-slate-800">
            <div className="row grid grid-cols-1 lg:grid-cols-2 gap-12">
              
              {/* Message Submission Area */}
              <div className="bg-white p-8 rounded-2xl border shadow-xs">
                <h2 className="text-2xl font-bold font-display text-slate-950 mb-3">
                  Send us a message
                </h2>
                <p className="text-slate-500 text-xs mb-6">
                  Got secondary inquiries, feedback, or need specific community assistance? Share details below.
                </p>

                {contactSuccess && (
                  <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 mb-6 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <p className="text-xs">Your inquiry was submitted successfully. The Guidance counselor list will review it promptly!</p>
                  </div>
                )}

                {contactError && (
                  <div className="bg-rose-50 text-rose-800 p-4 rounded-xl mb-6">
                    <p className="text-xs">{contactError}</p>
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                      placeholder="Enter full name"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                      placeholder="Enter email address"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                      placeholder="Enter subject"
                      value={contactSubject}
                      onChange={(e) => setContactSubject(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                      Message
                    </label>
                    <textarea
                      rows={4}
                      className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                      placeholder="Type your message here..."
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingInquiry}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-xl transition-all shadow-sm cursor-pointer block disabled:opacity-50"
                  >
                    {isSubmittingInquiry ? "Sending..." : "Send Message"}
                  </button>
                </form>
              </div>

              {/* Informational Panel (V. V. Wireframe: Address, phone, map check) */}
              <div className="flex flex-col gap-6">
                <div className="bg-white p-6 rounded-2xl border shadow-xs">
                  <h3 className="font-display font-bold text-slate-900 text-lg mb-4">
                    Office Information
                  </h3>

                  <div className="space-y-4">
                    <div className="flex gap-3 items-start">
                      <MapPin className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">Address</h4>
                        <p className="text-slate-500 text-sm">Barangay Sta. Ana, Taytay, Rizal, Philippines</p>
                      </div>
                    </div>

                    <div className="flex gap-3 items-start">
                      <Phone className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">Phone</h4>
                        <p className="text-slate-500 text-sm font-mono">+63 912 345 6789</p>
                      </div>
                    </div>

                    <div className="flex gap-3 items-start">
                      <Mail className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <h4 className="font-semibold text-slate-800 text-xs uppercase tracking-wide">Official Email</h4>
                        <p className="text-slate-500 text-sm font-mono">info@therapath.com</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Real Google Maps Location Integration */}
                <div className="bg-white border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all">
                  <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-wide">Real Location</h4>
                      <p className="text-[10px] text-slate-550">Barangay Sta. Ana Hall, Taytay, Rizal</p>
                    </div>
                    <a 
                      href="https://maps.app.goo.gl/MUNFfuxbnkiKS6Sb6"
                      target="_blank"
                      rel="noopener noreferrer"
                      referrerPolicy="no-referrer"
                      className="text-[10px] bg-emerald-50 hover:bg-emerald-110 border border-emerald-250 text-emerald-800 font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <MapPin className="w-3 h-3 text-emerald-700" />
                      <span>Open Maps</span>
                    </a>
                  </div>
                  
                  <div className="h-64 w-full bg-slate-100">
                    <iframe 
                      title="Barangay Sta. Ana Hall Location Map"
                      src="https://maps.google.com/maps?q=Barangay%20Sta.%20Ana%20Hall%20Taytay%20Rizal&t=&z=15&ie=UTF8&iwloc=&output=embed"
                      className="w-full h-full border-0"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: LOGIN PAGE                                        */}
        {/* ========================================================= */}
        {activeTab === "login" && (
          <div className="max-w-md mx-auto px-4 py-20 animate-fade-in text-slate-800">
            <div className="bg-white p-8 rounded-2xl border shadow-sm">
              <div className="flex flex-col items-center mb-6 text-center">
                <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 mb-2">
                  <Heart className="w-8 h-8 fill-emerald-600 animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold font-display text-slate-950">
                  Welcome Back
                </h2>
                <p className="text-slate-400 text-xs">
                  Sign in to access your custom counseling dashboard.
                </p>
              </div>

              {loginError && (
                <div className="bg-rose-50 text-rose-800 p-4 rounded-xl mb-6">
                  <p className="text-xs">{loginError}</p>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                    placeholder="Enter email address"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                    placeholder="Enter account password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isLoggingIn ? "Signing In..." : "Sign In"}
                </button>
              </form>

              {/* Demo accounts fast fill panels (Crucial requirement for UI presentation and ease-of-use) */}
              <div className="mt-8 pt-6 border-t border-slate-100">
                <div className="text-center mb-3">
                  <span className="text-xs bg-slate-100 text-slate-500 py-0.5 px-3 rounded-full font-semibold uppercase tracking-wider">
                    Demo Credentials
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => fillCredentials("user")}
                    className="border hover:bg-slate-50 text-slate-700 text-xs p-2.5 rounded-xl text-left block cursor-pointer transition-all"
                  >
                    <span className="font-semibold block mb-0.5 text-emerald-700">User Account</span>
                    <span className="text-slate-400 block truncate text-[10px]">juan@example.com</span>
                  </button>
                  <button
                    onClick={() => fillCredentials("admin")}
                    className="border hover:bg-slate-50 text-slate-700 text-xs p-2.5 rounded-xl text-left block cursor-pointer transition-all"
                  >
                    <span className="font-semibold block mb-0.5 text-emerald-700">Admin Counselor</span>
                    <span className="text-slate-400 block truncate text-[10px]">admin@therapath.com</span>
                  </button>
                </div>
              </div>

              <div className="mt-6 text-center text-xs">
                <span className="text-slate-450">Don't have an account? </span>
                <button
                  onClick={() => setActiveTab("register")}
                  className="text-emerald-700 font-semibold hover:underline cursor-pointer"
                >
                  Sign up
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 6: REGISTRATION PAGE                                  */}
        {/* ========================================================= */}
        {activeTab === "register" && (
          <div className="max-w-md mx-auto px-4 py-12 animate-fade-in text-slate-800">
            <div className="bg-white p-8 rounded-2xl border shadow-sm">
              <div className="flex flex-col items-center mb-6 text-center">
                <div className="p-3 bg-emerald-100 rounded-full text-emerald-600 mb-2">
                  <Heart className="w-8 h-8 fill-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold font-display text-slate-950">
                  Create Account
                </h2>
                <p className="text-slate-400 text-xs">
                  Join TheraPath and start your journey to success
                </p>
              </div>

              {regSuccess ? (
                <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 mb-6 text-center">
                  <h4 className="font-bold mb-1 col-emerald-900">Success!</h4>
                  <p className="text-xs">Account created successfully. Redirecting you to the Login screen...</p>
                </div>
              ) : (
                <>
                  {regError && (
                    <div className="bg-rose-50 text-rose-800 p-4 rounded-xl mb-6">
                      <p className="text-xs">{regError}</p>
                    </div>
                  )}

                  <form onSubmit={handleRegister} className="space-y-4">
                    
                    {/* Role Selection Option Toggle */}
                    <div>
                      <span className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                        Account Type
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRegRole("User")}
                          className={`py-2 text-xs font-medium rounded-lg border cursor-pointer transition-all text-center ${regRole === "User" ? "bg-emerald-600 text-white border-emerald-600 font-bold" : "bg-white text-slate-600 hover:bg-slate-50"}`}
                        >
                          👤 Register as User
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegRole("Admin")}
                          className={`py-2 text-xs font-medium rounded-lg border cursor-pointer transition-all text-center ${regRole === "Admin" ? "bg-emerald-600 text-white border-emerald-600 font-bold" : "bg-white text-slate-600 hover:bg-slate-50"}`}
                        >
                          🔑 Register as Admin
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                        placeholder="e.g. Juan Dela Cruz"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                        placeholder="e.g. name@example.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                        placeholder="e.g. 09123456789"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                        placeholder="At least 8 chars, 1 upper, 1 lower, 1 num"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        required
                        className="w-full border rounded-lg p-2.5 text-sm focus:outline-emerald-600"
                        placeholder="Verify password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isRegistering}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-xl transition-all shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {isRegistering ? "Creating Account..." : "Create Account"}
                    </button>
                  </form>
                </>
              )}

              <div className="mt-6 text-center text-xs">
                <span className="text-slate-450">Already have an account? </span>
                <button
                  onClick={() => setActiveTab("login")}
                  className="text-emerald-700 font-semibold hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Structured Clean Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-bold font-display text-xl">
              <div className="p-1 px-[7px] bg-emerald-600 text-white rounded-md text-xs">
                ♥
              </div>
              <span>TheraPath</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Serving the community members of Barangay Sta. Ana, Taytay, Rizal. Professional, confidential, and highly empathetic counseling services.
            </p>
          </div>

          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-3">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setActiveTab("home")} className="hover:text-emerald-400 cursor-pointer">Home</button></li>
              <li><button onClick={() => setActiveTab("about")} className="hover:text-emerald-400 cursor-pointer">About Us</button></li>
              <li><button onClick={() => setActiveTab("login")} className="hover:text-emerald-400 cursor-pointer">Login</button></li>
              <li><button onClick={() => setActiveTab("register")} className="hover:text-emerald-400 cursor-pointer">Register</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-3">Services</h4>
            <ul className="space-y-1.5 text-xs">
              <li>Academic Counseling</li>
              <li>Career Guidance</li>
              <li>Personal Counseling</li>
              <li>Group Workshops</li>
              <li>Crisis Consultations</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-3">Office Location</h4>
            <div className="space-y-2 text-xs">
              <p>Barangay Sta. Ana, Taytay, Rizal, Philippines</p>
              <p className="font-mono">Tel: +63 912 345 6789</p>
              <p className="font-mono text-emerald-400">info@therapath.com</p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center text-[10px] text-slate-600 border-t border-slate-850 pt-6 mt-8">
          <p>© 2026 TheraPath Guidance Counseling Office. All rights reserved.</p>
          <p className="mt-1 font-mono">Designed and Evaluated in Partial Fulfillment of Human-Computer Interaction 1.</p>
        </div>
      </footer>
    </div>
  );
}
