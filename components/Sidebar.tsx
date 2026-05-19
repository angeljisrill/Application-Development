"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  ShieldAlert, 
  Settings, 
  LogOut,
  GraduationCap,
  ClipboardList,
  Activity,
  Video,
  Target,
  Book,
  Compass,
  Award,
  BarChart2,
  Menu,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "next-auth/react";

export function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { data: session } = useSession();
  const role = (session?.user as any)?.role || "STUDENT";
  const name = session?.user?.name || "User Name";

  const adminOverview = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Users", href: "/admin/users", icon: Users },
    { name: "Courses", href: "/admin/courses", icon: BookOpen },
    { name: "Security Logs", href: "/admin/logs", icon: ShieldAlert },
    { name: "AI Alerts", href: "/admin/alerts", icon: Activity },
  ];

  const teacherOverview = [
    { name: "Dashboard", href: "/teacher", icon: LayoutDashboard },
    { name: "My Courses", href: "/teacher/courses", icon: BookOpen },
    { name: "Student Records", href: "/teacher/records", icon: BarChart2 },
  ];

  const studentOverview = [
    { name: "Dashboard", href: "/student", icon: LayoutDashboard },
    { name: "My Courses", href: "/student/courses", icon: BookOpen },
    { name: "Explore", href: "/student/explore", icon: Compass },
    { name: "My Grades", href: "/student/grades", icon: Award },
  ];

  const overviewLinks = role === "ADMIN" ? adminOverview : role === "TEACHER" ? teacherOverview : studentOverview;
  
  const settingsLinks = [
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Floating Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden absolute bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-[#0F765E] text-white flex items-center justify-center shadow-lg shadow-[#0F765E]/30 transition-transform active:scale-95"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar Container */}
      <div className={cn(
        "flex h-full flex-col bg-white text-slate-900 border-r border-slate-100/50",
        "absolute z-40 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 w-[260px] shrink-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-24 items-center gap-3 px-8 shrink-0">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F765E] text-white shadow-md shadow-[#0F765E]/20">
          <Book size={20} strokeWidth={2.5} />
        </div>
        <span className="text-xl font-black tracking-tight text-[#0F765E]">ELMS</span>
      </div>

      <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
        <div className="mb-8">
          <p className="px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Overview</p>
          <div className="space-y-1">
            {overviewLinks.map((link) => {
              const Icon = link.icon;
              // Treat /student/courses as active when on /student too if desired, or strictly match
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-4 px-8 py-3.5 transition-all duration-300 relative rounded-r-full mr-4",
                    isActive 
                      ? "text-[#0F765E] bg-white border border-[#0F765E]/10 font-bold shadow-sm" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-semibold"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0F765E] rounded-r-full" />
                  )}
                  <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "text-[#0F765E]" : "text-slate-400"} />
                  <span className="text-sm">{link.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <p className="px-8 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Settings</p>
          <div className="space-y-1">
            {settingsLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-4 px-8 py-3.5 transition-all duration-300 relative rounded-r-full mr-4",
                    isActive 
                      ? "text-[#0F765E] bg-white border border-[#0F765E]/10 font-bold shadow-sm" 
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-semibold"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0F765E] rounded-r-full" />
                  )}
                  <Icon size={18} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "text-[#0F765E]" : "text-slate-400"} />
                  <span className="text-sm">{link.name}</span>
                </Link>
              );
            })}
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full flex items-center gap-4 px-8 py-3.5 transition-all duration-300 text-rose-500 hover:bg-rose-50/50 font-semibold rounded-r-full mr-4"
            >
              <LogOut size={18} strokeWidth={2} />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="p-6 mt-auto border-t border-slate-100/50 bg-slate-50/30">
        <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-400 uppercase">
             {name[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{name}</p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{role}</p>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
