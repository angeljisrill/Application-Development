import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { 
  Search,
  SlidersHorizontal,
  BookOpen,
  MoreVertical,
  Bell,
  Briefcase,
  Mail,
  Zap,
  Target,
  Trophy,
  Clock,
  ChevronRight,
  CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { CourseThumbnail } from "@/components/dashboard/CourseThumbnail";

export default async function StudentDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "STUDENT") {
    redirect("/login");
  }

  const userId = (session.user as any).id;
  const userName = session.user?.name || "User";
  const firstName = userName.split(' ')[0];

  // Fetch real enrollments for the "Resume Learning" section
  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    take: 3,
    include: { course: { include: { instructor: true } } },
    orderBy: { enrolledAt: 'desc' }
  });

  const totalCourses = await prisma.enrollment.count({ where: { userId } });

  return (
    <div className="flex h-full w-full">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col p-4 md:p-8 lg:p-10 space-y-10">
        
        {/* Top Search Bar */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search your lessons or assignments..." 
              className="w-full bg-white border border-slate-100 rounded-2xl py-3.5 pl-12 pr-5 text-sm font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F765E]/20 shadow-sm"
            />
          </div>
          <button className="h-12 w-12 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 shadow-sm hover:text-[#0F765E] transition-colors">
            <SlidersHorizontal size={18} />
          </button>
        </div>

        {/* Welcome Banner */}
        <div className="bg-[#0F765E] rounded-[2.5rem] p-10 text-white relative overflow-hidden group shadow-2xl shadow-[#0F765E]/20">
          <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
          <div className="relative z-10 max-w-lg">
            <Link href="/student/courses" className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/90 text-[10px] font-black uppercase tracking-widest mb-6 hover:bg-white/20 hover:scale-105 transition-all cursor-pointer">
              <Zap size={14} className="fill-yellow-400 text-yellow-400" />
              Learning Overview
            </Link>
            <h1 className="text-4xl font-black mb-4 leading-tight">Welcome back, <span className="text-yellow-400">{firstName}!</span></h1>
            <p className="text-white/80 font-medium mb-8 leading-relaxed">
              You've completed 75% of your weekly target. Keep up the great work and reach your goals!
            </p>
            <Link 
              href="/student/explore"
              className="bg-white text-[#0F765E] px-8 py-3.5 rounded-xl text-sm font-black hover:bg-yellow-400 hover:text-slate-900 transition-all inline-flex items-center gap-2"
            >
              Discover More Subjects
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5">
            <div className="bg-blue-50 text-blue-500 w-12 h-12 rounded-2xl flex items-center justify-center">
              <BookOpen size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Courses</p>
              <p className="text-xl font-black text-slate-900">{totalCourses}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5">
            <div className="bg-amber-50 text-amber-500 w-12 h-12 rounded-2xl flex items-center justify-center">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Hours Spent</p>
              <p className="text-xl font-black text-slate-900">24.5</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5">
            <div className="bg-emerald-50 text-emerald-500 w-12 h-12 rounded-2xl flex items-center justify-center">
              <Trophy size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Achievements</p>
              <p className="text-xl font-black text-slate-900">12</p>
            </div>
          </div>
        </div>

        {/* Resume Learning Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-[#0A1A2F]">Resume Learning</h2>
            <Link href="/student/courses" className="text-sm font-bold text-[#0F765E] hover:underline">View All Courses</Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {enrollments.length === 0 ? (
              <div className="col-span-2 py-10 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 text-center">
                 <p className="text-slate-400 font-bold">No active courses. Time to start something new!</p>
              </div>
            ) : (
              enrollments.map((enr) => (
                <div key={enr.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center gap-5 hover:border-[#0F765E]/30 transition-all group">
                  <div className="h-20 w-20 rounded-2xl bg-slate-50 overflow-hidden shrink-0 relative">
                    <CourseThumbnail url={enr.course.thumbnail} title={enr.course.title} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[#0A1A2F] text-sm truncate mb-1">{enr.course.title}</h3>
                    <p className="text-[10px] font-medium text-slate-500 mb-3">Module 3 • Lesson 2</p>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#1AB77E] h-full rounded-full w-[65%]" />
                    </div>
                  </div>
                  <Link href={`/student/courses/${enr.course.id}`} className="h-10 w-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-[#0F765E] group-hover:text-white transition-all">
                    <ChevronRight size={18} />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Right Profile Panel */}
      <div className="w-[320px] bg-white border-l border-slate-100/50 p-8 flex flex-col items-center">
        
        <div className="w-full flex justify-between items-center mb-12">
          <h3 className="font-bold text-[#0A1A2F]">Daily Progress</h3>
          <button className="text-slate-400 hover:text-slate-900">
            <MoreVertical size={20} />
          </button>
        </div>

        <div className="relative mb-6">
          <div className="h-28 w-28 rounded-full border-4 border-slate-100 p-2">
            <div className="h-full w-full rounded-full bg-[#1AB77E]/10 flex items-center justify-center border-4 border-white">
              <span className="text-4xl font-black text-[#1AB77E]">{firstName[0]}</span>
            </div>
          </div>
          <div className="absolute bottom-2 right-2 h-4 w-4 bg-[#1AB77E] rounded-full border-2 border-white"></div>
          <svg className="absolute inset-0 h-28 w-28 -rotate-90 transform" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" fill="transparent" stroke="#1AB77E" strokeWidth="4" strokeDasharray="289" strokeDashoffset="100" strokeLinecap="round" />
          </svg>
        </div>

        <h2 className="text-xl font-black text-[#0A1A2F] mb-2">Almost there!</h2>
        <p className="text-xs font-medium text-[#4B7082] text-center mb-10 max-w-[200px] leading-relaxed">
          Complete one more lesson to hit your daily goal of 2 hours.
        </p>

        {/* Action Icons */}
        <div className="flex gap-4 mb-12 w-full">
          <div className="flex-1 bg-slate-50 p-4 rounded-2xl text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">XP Points</p>
            <p className="text-lg font-black text-[#0F765E]">1,250</p>
          </div>
          <div className="flex-1 bg-slate-50 p-4 rounded-2xl text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Streak</p>
            <p className="text-lg font-black text-orange-500">7 Days</p>
          </div>
        </div>

        {/* Goals List */}
        <div className="w-full space-y-4">
           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Today's Target</h3>
           {[
             { name: "Web Dev Basics", done: true },
             { name: "AI Fundamentals", done: false },
             { name: "UI Design Quiz", done: false },
           ].map((goal, i) => (
             <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
                <div className={cn("h-5 w-5 rounded-md flex items-center justify-center border-2 transition-all", goal.done ? "bg-[#1AB77E] border-[#1AB77E] text-white" : "border-slate-300 bg-white")}>
                   {goal.done && <CheckCircle2 size={12} />}
                </div>
                <span className={cn("text-xs font-bold", goal.done ? "text-slate-400 line-through" : "text-slate-700")}>{goal.name}</span>
             </div>
           ))}
        </div>

      </div>
    </div>
  );
}

