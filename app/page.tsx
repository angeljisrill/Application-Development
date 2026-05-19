"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ShieldCheck, 
  BrainCircuit, 
  Zap, 
  BarChart3, 
  Lock, 
  Users, 
  ArrowRight, 
  LayoutDashboard, 
  BookOpen, 
  Activity, 
  Star, 
  PlayCircle, 
  Loader2, 
  ShieldAlert,
  ChevronRight,
  LogIn,
  UserPlus,
  RefreshCw,
  AlertCircle,
  FileText,
  Video
} from "lucide-react";
import { CourseThumbnail } from "@/components/dashboard/CourseThumbnail";

interface Course {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  instructor: {
    name: string;
    image: string | null;
  };
  _count: {
    modules: number;
    enrollments: number;
  };
}

export default function VisitorDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"overview" | "courses" | "logs" | "sandbox">("overview");

  // Auth Redirection
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (role === "ADMIN") router.push("/admin");
      else if (role === "TEACHER") router.push("/teacher");
      else if (role === "STUDENT") router.push("/student");
    }
  }, [session, status, router]);

  // Course Explore State
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Live Logs Simulation State
  const [logs, setLogs] = useState<any[]>([
    { id: 1, time: "15:42:01", user: "stud_882", type: "INFO", text: "Logged in from 192.168.1.15" },
    { id: 2, time: "15:42:15", user: "stud_113", type: "WARNING", text: "Tab switched away from 'Basic Chemistry' Exam. Integrity: 88%" },
    { id: 3, time: "15:43:02", user: "teach_404", type: "INFO", text: "Uploaded 'Lecture_02.pdf' for Biology" },
    { id: 4, time: "15:43:40", user: "stud_882", type: "INFO", text: "Completed lesson 'Introduction to React'" },
    { id: 5, time: "15:44:11", user: "stud_991", type: "DANGER", text: "Multiple window switches detected. Risk score raised to 74%" },
  ]);

  // Proctoring Sandbox State
  const [sandboxActive, setSandboxActive] = useState(false);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [inactivitySec, setInactivitySec] = useState(0);
  const [riskScore, setRiskScore] = useState(0);
  const [focusStatus, setFocusStatus] = useState("Active");
  const lastActiveTime = useRef(Date.now());

  // Fetch Public Courses
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await fetch("/api/courses/explore");
        if (res.ok) {
          const data = await res.json();
          setCourses(data);
        }
      } catch (err) {
        console.error("Failed to fetch courses", err);
      } finally {
        setCoursesLoading(false);
      }
    };
    fetchCourses();
  }, []);

  // Update Simulated Logs Ticker
  useEffect(() => {
    const timer = setInterval(() => {
      const users = ["stud_223", "stud_882", "stud_113", "stud_991", "teach_404", "admin_01"];
      const messages = [
        { type: "INFO", text: "Navigated to Course Dashboard" },
        { type: "INFO", text: "Started 'Advanced Math Module 1' Video Lecture" },
        { type: "WARNING", text: "Focus lost: browser window deactivated. Integrity: 91%" },
        { type: "INFO", text: "Uploaded image attachment 'hw_solution.png'" },
        { type: "DANGER", text: "Forbidden browser action detected: Tab switch during Quiz! Risk score: 65%" },
        { type: "INFO", text: "System Integrity Scan: No active session threats detected" }
      ];

      const randomUser = users[Math.floor(Math.random() * users.length)];
      const randomMsg = messages[Math.floor(Math.random() * messages.length)];
      const time = new Date().toLocaleTimeString();

      setLogs(prev => [
        { id: Date.now(), time, user: randomUser, type: randomMsg.type, text: randomMsg.text },
        ...prev.slice(0, 9) // Keep last 10
      ]);
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  // Sandbox Proctoring Monitoring logic
  useEffect(() => {
    if (!sandboxActive) return;

    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - lastActiveTime.current) / 1000);
      setInactivitySec(diff);
      
      // Calculate risk score based on switches and inactivity
      const score = tabSwitches * 25 + Math.min(diff * 3, 50);
      setRiskScore(Math.min(score, 100));
    }, 1000);

    const handleBlur = () => {
      setTabSwitches(prev => {
        const next = prev + 1;
        setRiskScore(Math.min(next * 25 + Math.min(inactivitySec * 3, 50), 100));
        return next;
      });
      setFocusStatus("Lost (Tab Switched)");
    };

    const handleFocus = () => {
      setFocusStatus("Active");
      lastActiveTime.current = Date.now();
    };

    const handleMouseMove = () => {
      lastActiveTime.current = Date.now();
      setInactivitySec(0);
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("keydown", handleMouseMove);

    return () => {
      clearInterval(interval);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("keydown", handleMouseMove);
    };
  }, [sandboxActive, tabSwitches, inactivitySec]);

  const handleResetSandbox = () => {
    setTabSwitches(0);
    setInactivitySec(0);
    setRiskScore(0);
    setFocusStatus("Active");
    lastActiveTime.current = Date.now();
  };

  // Mock backup courses if no courses exist in db yet
  const defaultCourses: Course[] = [
    {
      id: "demo-1",
      title: "Introduction to Artificial Intelligence & Neural Networks",
      description: "Learn the fundamentals of modern machine learning, deep neural networks, and cognitive computing model implementation.",
      thumbnail: null,
      instructor: { name: "Dr. Elizabeth Vance", image: null },
      _count: { modules: 6, enrollments: 342 }
    },
    {
      id: "demo-2",
      title: "Advanced Full-Stack Web Engineering with Next.js",
      description: "Build production-ready, highly secure web applications using Next.js, Prisma, PostgreSQL, and modern Tailwind design systems.",
      thumbnail: null,
      instructor: { name: "Prof. Marcus Brody", image: null },
      _count: { modules: 12, enrollments: 512 }
    },
    {
      id: "demo-3",
      title: "Principles of Cybersecurity & Proctoring Ethics",
      description: "Explore the technical details of security logging, intrusion detection, tab-focus tracking, and the ethical parameters of AI surveillance.",
      thumbnail: null,
      instructor: { name: "Sarah Connor (Admin)", image: null },
      _count: { modules: 4, enrollments: 198 }
    }
  ];

  const displayCourses = courses.length > 0 ? courses : defaultCourses;
  const filteredCourses = displayCourses.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
    c.instructor.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#070b19] text-slate-100 font-sans">
      
      {/* SIDEBAR (DESKTOP) */}
      <aside className="hidden lg:flex w-80 flex-col bg-[#0b1329] border-r border-[#1e293b]/50 text-slate-300 p-6 flex-shrink-0 relative">
        <div className="flex items-center gap-3 mb-10">
          <div className="h-10 w-10 items-center justify-center flex rounded-xl bg-[#10b981] text-white shadow-lg shadow-[#10b981]/20">
            <ShieldCheck size={24} />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white block leading-none">ELMS AI</span>
            <span className="text-[9px] font-black text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full uppercase tracking-widest mt-1 inline-block">Visitor Mode</span>
          </div>
        </div>

        <nav className="space-y-1.5 flex-1">
          <button 
            onClick={() => setActiveTab("overview")}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === "overview" ? "bg-[#10b981] text-white shadow-lg shadow-[#10b981]/25" : "hover:bg-slate-800/50 text-slate-400 hover:text-slate-200"
            }`}
          >
            <LayoutDashboard size={18} />
            Overview
          </button>
          <button 
            onClick={() => setActiveTab("courses")}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === "courses" ? "bg-[#10b981] text-white shadow-lg shadow-[#10b981]/25" : "hover:bg-slate-800/50 text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen size={18} />
            Explore Courses
          </button>
          <button 
            onClick={() => setActiveTab("logs")}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === "logs" ? "bg-[#10b981] text-white shadow-lg shadow-[#10b981]/25" : "hover:bg-slate-800/50 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity size={18} />
            Live Logs Feed
          </button>
          <button 
            onClick={() => setActiveTab("sandbox")}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm transition-all ${
              activeTab === "sandbox" ? "bg-[#10b981] text-white shadow-lg shadow-[#10b981]/25" : "hover:bg-slate-800/50 text-slate-400 hover:text-slate-200"
            }`}
          >
            <BrainCircuit size={18} />
            AI Proctoring Demo
          </button>
        </nav>

        {/* Callout box to register */}
        <div className="bg-[#101935] border border-[#1e293b]/70 rounded-2xl p-5 mt-auto space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
              <Lock size={16} />
            </div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider">Restricted Access</h4>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
            Visitor mode offers preview features. Sign in to create modules, upload file attachments (PDFs/images), watch lectures, or take exams.
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link href="/login" className="bg-[#191970] hover:bg-[#111155] text-white py-2 rounded-xl text-center text-xs font-bold transition-all shadow-md">
              Log In
            </Link>
            <Link href="/login" className="bg-[#10b981] hover:bg-[#0e9f6e] text-white py-2 rounded-xl text-center text-xs font-bold transition-all shadow-md">
              Register
            </Link>
          </div>
        </div>
      </aside>

      {/* MOBILE NAV */}
      <header className="lg:hidden bg-[#0b1329] border-b border-[#1e293b]/50 px-6 py-4 flex items-center justify-between z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 items-center justify-center flex rounded-lg bg-[#10b981] text-white shadow-lg">
            <ShieldCheck size={18} />
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-white block">ELMS AI</span>
            <span className="text-[8px] font-black text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Visitor</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="bg-[#191970] hover:bg-[#111155] text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all">
            Login
          </Link>
          <Link href="/login" className="bg-[#10b981] hover:bg-[#0e9f6e] text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all">
            Register
          </Link>
        </div>
      </header>

      {/* MOBILE TAB BAR */}
      <div className="lg:hidden bg-[#0e1730] border-b border-[#1e293b]/50 flex overflow-x-auto py-2.5 px-4 gap-2 scrollbar-hide flex-shrink-0">
        {[
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          { id: "courses", label: "Courses", icon: BookOpen },
          { id: "logs", label: "AI Logs", icon: Activity },
          { id: "sandbox", label: "Proctor Demo", icon: BrainCircuit }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id ? "bg-[#10b981] text-white shadow-md shadow-[#10b981]/25" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* MAIN VIEW */}
      <main className="flex-1 p-6 lg:p-12 overflow-y-auto max-w-7xl mx-auto w-full space-y-8">
        
        {/* TOP BAR / GREETING */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#1e293b]/50 pb-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">Visitor Dashboard</h1>
            <p className="text-sm font-medium text-slate-400 mt-1">Explore ELMS AI platform features before creating an account.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/login" className="bg-[#191970] hover:bg-[#111155] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md flex items-center gap-2 border border-[#191970]/50">
              <LogIn size={16} /> Sign In
            </Link>
            <Link href="/login" className="bg-[#10b981] hover:bg-[#0e9f6e] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md flex items-center gap-2">
              <UserPlus size={16} /> Register
            </Link>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-in">
            {/* Banner */}
            <div className="bg-gradient-to-r from-[#10b981] to-[#3b82f6] rounded-[2rem] p-8 lg:p-12 shadow-xl shadow-[#10b981]/5 relative overflow-hidden group">
              <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-white/5 skew-x-12 translate-x-12 pointer-events-none" />
              <div className="max-w-2xl space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold">
                  <Zap size={14} /> Interactive Preview
                </div>
                <h2 className="text-3xl lg:text-4xl font-black leading-tight text-white">
                  Next-Gen Learning Managed with Intelligent AI Proctoring
                </h2>
                <p className="text-white/80 text-sm md:text-base font-medium leading-relaxed">
                  Welcome to our Sandbox Dashboard! Take a look around. You can browse all public courses, 
                  observe our live simulated integrity updates, or run the live Proctoring Demo in real-time.
                </p>
                <div className="pt-2 flex gap-4">
                  <button 
                    onClick={() => setActiveTab("courses")}
                    className="bg-white hover:bg-slate-50 text-[#070b19] px-6 py-3 rounded-xl text-sm font-black transition-all shadow-lg flex items-center gap-2"
                  >
                    Browse Courses <ArrowRight size={16} />
                  </button>
                  <button 
                    onClick={() => setActiveTab("sandbox")}
                    className="bg-black/25 hover:bg-black/35 text-white px-6 py-3 rounded-xl text-sm font-bold transition-all border border-white/20"
                  >
                    Test Proctoring
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 rounded-2xl bg-[#10b981]/10 flex items-center justify-center text-[#10b981]">
                  <BookOpen size={24} />
                </div>
                <div>
                  <span className="text-2xl font-black text-white">{displayCourses.length}</span>
                  <span className="text-xs font-bold text-slate-400 block mt-0.5">Public Subject Courses</span>
                </div>
              </div>

              <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                  <Users size={24} />
                </div>
                <div>
                  <span className="text-2xl font-black text-white">1,480</span>
                  <span className="text-xs font-bold text-slate-400 block mt-0.5">Enrolled Students</span>
                </div>
              </div>

              <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <span className="text-2xl font-black text-white">98.2%</span>
                  <span className="text-xs font-bold text-slate-400 block mt-0.5">Average Integrity Index</span>
                </div>
              </div>
            </div>

            {/* Simulated Live Ticker Dashboard Section */}
            <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Activity className="text-[#10b981]" size={20} />
                  <h3 className="text-lg font-black text-white">Live Proctoring Feeds (Simulated)</h3>
                </div>
                <span className="text-[10px] font-black text-[#10b981] bg-[#10b981]/10 px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#10b981] animate-ping" /> Real-time active
                </span>
              </div>
              
              <div className="border border-[#1e293b]/50 rounded-2xl overflow-hidden divide-y divide-[#1e293b]/50">
                {logs.slice(0, 4).map((log) => (
                  <div key={log.id} className="p-4 flex items-center justify-between text-xs transition-all hover:bg-slate-800/20">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-500 font-mono">{log.time}</span>
                      <span className="bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded text-[10px]">{log.user}</span>
                      <span className="text-slate-300 font-medium">{log.text}</span>
                    </div>
                    <div>
                      {log.type === "INFO" && <span className="bg-[#10b981]/15 text-[#10b981] font-bold px-2 py-0.5 rounded-full text-[10px]">INFO</span>}
                      {log.type === "WARNING" && <span className="bg-amber-500/15 text-amber-400 font-bold px-2 py-0.5 rounded-full text-[10px]">WARN</span>}
                      {log.type === "DANGER" && <span className="bg-rose-500/15 text-rose-400 font-bold px-2 py-0.5 rounded-full text-[10px]">DANGER</span>}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center pt-2">
                <button 
                  onClick={() => setActiveTab("logs")}
                  className="text-xs text-[#10b981] hover:underline font-bold"
                >
                  View full logs page &rarr;
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EXPLORE COURSES TAB */}
        {activeTab === "courses" && (
          <div className="space-y-8 animate-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-black text-white">Public Courses Catalog</h2>
                <p className="text-sm font-medium text-slate-400">Select any course card to preview details and lesson configurations.</p>
              </div>
              <div className="w-full md:w-80">
                <input 
                  type="text" 
                  placeholder="Search course title or instructor..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0b1329] border border-[#1e293b]/70 rounded-xl px-4 py-3 text-sm font-bold text-white outline-none focus:ring-2 focus:ring-[#10b981]/40 transition-all"
                />
              </div>
            </div>

            {coursesLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-80 bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] animate-pulse" />
                ))}
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="text-center py-20 bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem]">
                <AlertCircle size={40} className="text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white">No courses match your query</h3>
                <p className="text-sm text-slate-400 mt-1">Try searching for other subjects or keywords.</p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCourses.map((course) => (
                  <div 
                    key={course.id} 
                    onClick={() => setSelectedCourse(course)}
                    className="bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] p-6 shadow-sm hover:shadow-xl hover:shadow-black/20 hover:border-[#10b981]/40 transition-all duration-300 group flex flex-col cursor-pointer"
                  >
                    <div className="aspect-[4/3] w-full rounded-2xl bg-slate-950 mb-5 overflow-hidden relative border border-[#1e293b]/50">
                      <CourseThumbnail 
                        url={course.thumbnail} 
                        title={course.title} 
                        className="group-hover:scale-105 transition-transform duration-500" 
                      />
                      <div className="absolute top-3 left-3">
                        <span className="bg-slate-900/90 backdrop-blur-sm text-[#10b981] text-[9px] font-black uppercase tracking-widest px-2.5 py-1.5 rounded-lg shadow-sm border border-[#1e293b]/50">
                          {course.instructor.name.split(' ')[0]}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-base font-black text-white mb-2 leading-snug group-hover:text-[#10b981] transition-colors line-clamp-2">
                          {course.title}
                        </h3>
                        <p className="text-xs text-slate-400 font-medium line-clamp-2 mb-4 leading-relaxed text-justify">
                          {course.description || "No description provided. Click to preview course structure."}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pt-3 border-t border-[#1e293b]/50 mt-auto">
                        <span className="flex items-center gap-1.5"><PlayCircle size={14} className="text-slate-400" /> {course._count.modules} modules</span>
                        <span className="flex items-center gap-1.5"><Users size={14} className="text-slate-400" /> {course._count.enrollments} enrolled</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* LIVE LOGS TAB */}
        {activeTab === "logs" && (
          <div className="space-y-8 animate-in">
            <div>
              <h2 className="text-2xl font-black text-white">Platform Activity Monitor</h2>
              <p className="text-sm font-medium text-slate-400">Simulating live security audit and anti-cheat triggers across active sessions.</p>
            </div>

            <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] p-6 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-ping" />
                  <span className="text-xs font-black tracking-wider text-slate-300 uppercase">Live SysLog Stream</span>
                </div>
                <button 
                  onClick={() => setLogs([])}
                  className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1.5"
                >
                  Clear Log Screen
                </button>
              </div>

              <div className="bg-slate-950 rounded-2xl p-4 font-mono text-xs border border-[#1e293b] min-h-[400px] max-h-[500px] overflow-y-auto space-y-2.5 scrollbar-thin">
                {logs.length === 0 ? (
                  <p className="text-slate-600 italic">Waiting for syslog updates...</p>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="flex flex-col sm:flex-row sm:items-center gap-2 py-1 text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-600">[{log.time}]</span>
                        <span className="text-[#10b981] font-bold">SYS_MONITOR:</span>
                      </div>
                      <div className="flex-1">
                        <span className="text-slate-400 font-bold bg-slate-900 px-1.5 py-0.5 rounded mr-2">{log.user}</span>
                        <span>{log.text}</span>
                      </div>
                      <div>
                        {log.type === "INFO" && <span className="text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded font-black border border-emerald-900/35 text-[10px]">SUCCESS</span>}
                        {log.type === "WARNING" && <span className="text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded font-black border border-amber-900/35 text-[10px]">WARN</span>}
                        {log.type === "DANGER" && <span className="text-rose-400 bg-rose-950/50 px-2 py-0.5 rounded font-black border border-rose-900/35 text-[10px]">ANOMALY</span>}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-5 flex items-start gap-4">
                <ShieldAlert className="text-amber-400 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="text-sm font-bold text-white">How ELMS Logs Security Anomalies</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Under active student proctoring, when a student triggers tab-switches, copy-paste block overrides, or logs out unexpectedly, the system records it directly in the <strong>SecurityLog</strong> DB schema. Administrators can view these risk vectors in real-time.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SANDBOX DEMO TAB */}
        {activeTab === "sandbox" && (
          <div className="space-y-8 animate-in">
            <div>
              <h2 className="text-2xl font-black text-white">AI Proctoring Sandbox</h2>
              <p className="text-sm font-medium text-slate-400">Interactively test how the e-learning focus tracking monitors cheating vectors in real-time.</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
              
              {/* Left Settings Panel */}
              <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] p-6 space-y-6 lg:col-span-1">
                <h3 className="text-lg font-black text-white">Simulator Controls</h3>
                
                <div className="space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">
                    Toggle active proctoring to begin. While enabled, the window will listen to mouse hover, keyboard interaction, and browser focus.
                  </p>
                  
                  <button 
                    onClick={() => {
                      setSandboxActive(!sandboxActive);
                      if(!sandboxActive) handleResetSandbox();
                    }}
                    className={`w-full py-4 rounded-2xl font-black text-sm transition-all shadow-md ${
                      sandboxActive 
                        ? "bg-rose-500 hover:bg-rose-600 text-white" 
                        : "bg-[#10b981] hover:bg-[#0e9f6e] text-white"
                    }`}
                  >
                    {sandboxActive ? "Stop Proctoring" : "Start Live Proctoring"}
                  </button>

                  {sandboxActive && (
                    <button 
                      onClick={handleResetSandbox}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-3.5 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <RefreshCw size={14} /> Reset Statistics
                    </button>
                  )}
                </div>

                <div className="pt-4 border-t border-[#1e293b]/50 space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">How to trigger alarms:</h4>
                  <ul className="text-xs text-slate-400 space-y-2.5 list-disc pl-4 font-medium">
                    <li>Open a new browser tab or switch to another app</li>
                    <li>Click onto your desktop or secondary monitor</li>
                    <li>Minimize or resize this window</li>
                    <li>Remain completely idle (no typing or cursor movements)</li>
                  </ul>
                </div>
              </div>

              {/* Right Live Monitor Panel */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Stats Readout */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-2xl p-5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Focus Status</span>
                    <span className={`text-lg font-black block mt-1.5 ${
                      !sandboxActive 
                        ? "text-slate-500" 
                        : focusStatus === "Active" 
                          ? "text-[#10b981]" 
                          : "text-rose-400 animate-pulse"
                    }`}>
                      {!sandboxActive ? "Inactive" : focusStatus}
                    </span>
                  </div>

                  <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-2xl p-5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Tab Switches</span>
                    <span className="text-2xl font-black text-white block mt-1">{tabSwitches}</span>
                  </div>

                  <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-2xl p-5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Inactivity Timer</span>
                    <span className="text-2xl font-black text-white block mt-1">{inactivitySec}s</span>
                  </div>
                </div>

                {/* Risk Score Gauge */}
                <div className="bg-[#0b1329] border border-[#1e293b]/50 rounded-[2rem] p-6 space-y-4">
                  <div className="flex justify-between items-center text-sm font-bold">
                    <span className="text-slate-300">AI Integrity Risk Score</span>
                    <span className={`${
                      riskScore < 30 
                        ? "text-[#10b981]" 
                        : riskScore < 70 
                          ? "text-amber-400" 
                          : "text-rose-400 font-black"
                    }`}>{riskScore}% Risk</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-[#1e293b]">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        riskScore < 30 
                          ? "bg-[#10b981]" 
                          : riskScore < 70 
                            ? "bg-amber-400" 
                            : "bg-rose-500"
                      }`}
                      style={{ width: `${riskScore}%` }}
                    />
                  </div>

                  {/* Message details */}
                  <div className="text-xs text-slate-400 font-medium leading-relaxed pt-2">
                    {!sandboxActive ? (
                      <span className="italic text-slate-500">Proctoring engine is turned off. Start the live proctoring to begin telemetry logs.</span>
                    ) : riskScore === 0 ? (
                      <span className="text-emerald-400 font-bold">✓ Fully compliant. Focus is maintained inside the classroom environment.</span>
                    ) : riskScore < 50 ? (
                      <span className="text-amber-400">⚠ Warning: Slight inactivity or single tab-switch logged. Risk index rising.</span>
                    ) : (
                      <span className="text-rose-400 font-black flex items-center gap-1.5">
                        <AlertCircle size={14} /> Critical: High risk cheat factors detected. Proctor logs sent to server databases.
                      </span>
                    )}
                  </div>
                </div>

                {/* Simulated exam window */}
                <div className="bg-slate-950 border border-[#1e293b] rounded-[2rem] p-8 text-center space-y-4 relative overflow-hidden min-h-[220px] flex flex-col justify-center items-center">
                  {!sandboxActive ? (
                    <div className="space-y-2">
                      <Lock size={32} className="text-slate-600 mx-auto" />
                      <h4 className="text-base font-bold text-slate-400">Exam Window Locked</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Enable "Start Live Proctoring" to unlock the virtual exam worksheet and begin interactions.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-w-md animate-in">
                      <h4 className="text-sm font-black text-[#10b981] uppercase tracking-widest">Active Exam Sandbox Session</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Currently tracking cursor and document focus. Switch tabs or click out to trigger warning triggers.
                      </p>
                      <div className="bg-slate-900 border border-[#1e293b]/70 p-4 rounded-xl text-left font-sans text-xs space-y-2">
                        <p className="font-bold text-white">Sample Quiz Question:</p>
                        <p className="text-slate-400 font-medium">Explain the difference between supervised and unsupervised learning algorithms.</p>
                        <textarea 
                          placeholder="Type your mock answer here..."
                          className="w-full bg-slate-950 border border-[#1e293b]/60 rounded-lg p-2.5 text-xs text-slate-200 outline-none focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981] transition-all resize-none mt-2 h-16"
                        />
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        )}

      </main>

      {/* COURSE PREVIEW MODAL */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0b1329] border border-[#1e293b] rounded-[2.5rem] p-6 lg:p-8 max-w-2xl w-full shadow-2xl space-y-6 relative animate-in">
            
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-[10px] font-black text-[#10b981] bg-[#10b981]/10 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                  Course Preview
                </span>
                <h3 className="text-2xl font-black text-white mt-2 leading-snug">{selectedCourse.title}</h3>
                <p className="text-xs text-slate-400 mt-1 font-bold">Instructor: {selectedCourse.instructor.name}</p>
              </div>
              <button 
                onClick={() => setSelectedCourse(null)}
                className="text-slate-400 hover:text-white font-bold text-sm bg-slate-800 h-8 w-8 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">About this Course</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-medium text-justify">
                {selectedCourse.description || "Learn the ins and outs of this course syllabus, structured with interactive modules and assignments designed by certified faculty."}
              </p>
            </div>

            {/* Restricted overlay module list */}
            <div className="relative border border-[#1e293b]/50 rounded-2xl overflow-hidden p-6 bg-slate-950/40">
              {/* Blur lock overlay */}
              <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex flex-col justify-center items-center p-6 text-center space-y-3 z-10">
                <Lock size={28} className="text-amber-400" />
                <h5 className="text-xs font-black text-white uppercase tracking-wider">Access Blocked (Visitor Mode)</h5>
                <p className="text-[11px] text-slate-400 max-w-xs leading-relaxed font-medium">
                  Enrollment, module playlists, quizzes, and files (images/PDFs) are locked. Please register a student account to unlock.
                </p>
                <div className="flex gap-3 pt-2">
                  <Link href="/login" className="bg-[#10b981] hover:bg-[#0e9f6e] text-white px-5 py-2 rounded-xl text-xs font-black transition-all shadow-md">
                    Create Account
                  </Link>
                  <button 
                    onClick={() => setSelectedCourse(null)}
                    className="bg-slate-800 text-slate-300 px-5 py-2 rounded-xl text-xs font-bold hover:bg-slate-700 transition-all"
                  >
                    Go Back
                  </button>
                </div>
              </div>

              {/* Mock items behind blur */}
              <div className="space-y-3 pointer-events-none opacity-20">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold">Module 1: Course Fundamentals</span>
                  <span className="text-slate-500 flex items-center gap-1"><Video size={10} /> Video</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold">Module 2: Practical Exercises & Quizzes</span>
                  <span className="text-slate-500 flex items-center gap-1"><FileText size={10} /> PDF</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

