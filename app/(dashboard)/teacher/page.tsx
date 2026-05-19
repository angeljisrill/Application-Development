import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Award,
  ChevronRight,
  Clock,
  Calendar
} from "lucide-react";
import Link from "next/link";
import { CourseThumbnail } from "@/components/dashboard/CourseThumbnail";

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "TEACHER") {
    redirect("/login");
  }

  const instructorId = (session.user as any).id;

  // Fetch teacher stats
  const courses = await prisma.course.findMany({
    where: { instructorId },
    include: {
      _count: {
        select: { enrollments: true, modules: true }
      }
    }
  });

  const totalEnrollments = courses.reduce((acc, c) => acc + c._count.enrollments, 0);
  const totalModules = courses.reduce((acc, c) => acc + c._count.modules, 0);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Welcome back, {session.user?.name?.split(' ')[0]}!</h1>
          <p className="text-slate-500 font-medium mt-1">Here's what's happening with your courses today.</p>
        </div>
        <Link 
          href="/teacher/courses/create"
          className="bg-[#0F765E] hover:bg-[#0A5D4A] text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-xl shadow-[#0F765E]/20 text-center"
        >
          Create New Course
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Students", value: totalEnrollments, icon: Users, color: "bg-blue-500", text: "text-blue-500" },
          { label: "Active Courses", value: courses.length, icon: BookOpen, color: "bg-[#0F765E]", text: "text-[#0F765E]" },
          { label: "Total Modules", value: totalModules, icon: TrendingUp, color: "bg-orange-500", text: "text-orange-500" },
          { label: "Student Rating", value: "4.9", icon: Award, color: "bg-yellow-500", text: "text-yellow-500" },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-5">
            <div className={`${stat.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-black/5`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Recent Courses */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900">Your Recent Courses</h2>
            <Link href="/teacher/courses" className="text-sm font-bold text-[#0F765E] hover:underline">View All</Link>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2">
            {courses.slice(0, 4).map((course) => (
              <div key={course.id} className="bg-white rounded-[2rem] p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                <div className="aspect-video bg-slate-50 rounded-2xl mb-4 overflow-hidden relative">
                  <CourseThumbnail url={course.thumbnail} title={course.title} />
                </div>
                <h3 className="font-bold text-slate-900 mb-1 truncate">{course.title}</h3>
                <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
                  <span className="flex items-center gap-1"><Users size={14} /> {course._count.enrollments}</span>
                  <span className="flex items-center gap-1"><BookOpen size={14} /> {course._count.modules} modules</span>
                </div>
              </div>
            ))}
            {courses.length === 0 && (
              <div className="col-span-2 py-12 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 text-center">
                 <p className="text-slate-400 font-bold">No courses created yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity / Notifications */}
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-slate-900">Recent Activity</h2>
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-8 space-y-8">
               {[
                 { title: "New Enrollment", desc: "Student enrolled in Advanced Physics", time: "2m ago", icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
                 { title: "Quiz Submitted", desc: "A student finished 'Quiz 1: Introduction'", time: "1h ago", icon: Award, color: "text-yellow-500", bg: "bg-yellow-50" },
                 { title: "Course Published", desc: "Your 'Quantum Mechanics' course is live", time: "3h ago", icon: BookOpen, color: "text-[#0F765E]", bg: "bg-emerald-50" },
               ].map((act, i) => (
                 <div key={i} className="flex gap-4 group">
                    <div className={`${act.bg} ${act.color} w-12 h-12 rounded-xl flex items-center justify-center shrink-0`}>
                      <act.icon size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-0.5">
                        <h4 className="font-bold text-slate-900 text-sm">{act.title}</h4>
                        <span className="text-[10px] font-bold text-slate-400">{act.time}</span>
                      </div>
                      <p className="text-xs font-medium text-slate-500">{act.desc}</p>
                    </div>
                 </div>
               ))}
            </div>
            <button className="w-full py-5 bg-slate-50 border-t border-slate-100 text-xs font-bold text-slate-500 hover:bg-slate-100 transition-all uppercase tracking-widest">
              View All Notifications
            </button>
          </div>

          {/* Quick Actions */}
          <div className="bg-[#191970] rounded-[2.5rem] p-8 text-white">
            <h3 className="font-bold mb-4">Quick Links</h3>
            <div className="space-y-2">
               <Link href="/teacher/records" className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all group">
                 <span className="text-sm font-bold">Student Records</span>
                 <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
               </Link>
               <Link href="/teacher/courses" className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all group">
                 <span className="text-sm font-bold">Course Library</span>
                 <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
               </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
