import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookOpen, PlayCircle, Clock } from "lucide-react";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { CourseThumbnail } from "@/components/dashboard/CourseThumbnail";

export default async function StudentCoursesPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "STUDENT") {
    redirect("/login");
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: (session.user as any).id },
    include: { course: { include: { instructor: true } } },
    orderBy: { enrolledAt: 'desc' }
  });

  return (
    <div className="animate-in p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
      <DashboardHeader />
      
      <div className="mb-10">
        <h1 className="text-3xl font-black text-slate-900 mb-2">My Courses</h1>
        <p className="text-slate-500 font-medium">Continue your learning journey</p>
      </div>

      {enrollments.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-16 text-center shadow-sm border border-slate-50 flex flex-col items-center justify-center">
          <div className="h-24 w-24 rounded-full bg-slate-50 text-slate-300 flex items-center justify-center mb-6">
            <BookOpen size={48} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">No Courses Yet</h2>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto">You haven't enrolled in any courses. Explore the catalog to start learning!</p>
          <Link href="/student" className="btn-primary py-3 px-8 text-sm font-bold shadow-lg shadow-primary/20">
            Explore Courses
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enrollment) => (
            <div key={enrollment.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-50 group hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 flex flex-col h-full">
              <div className="aspect-[4/3] relative m-3 rounded-[1.5rem] overflow-hidden bg-slate-100 shrink-0">
                <CourseThumbnail 
                  url={enrollment.course.thumbnail} 
                  title={enrollment.course.title} 
                  className="group-hover:scale-110 transition-transform duration-700" 
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-black text-primary uppercase">Enrolled</span>
                </div>
                {/* Overlay play button on hover */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="h-16 w-16 rounded-full bg-white text-primary flex items-center justify-center shadow-2xl scale-50 group-hover:scale-100 transition-transform duration-500 delay-100">
                    <PlayCircle size={32} />
                  </div>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2 flex-1 flex flex-col">
                <h3 className="font-bold text-slate-900 leading-snug mb-4 group-hover:text-primary transition-colors line-clamp-2">{enrollment.course.title}</h3>
                
                <div className="mt-auto">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-8 w-8 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                      {enrollment.course.instructor.image ? (
                        <img src={enrollment.course.instructor.image} alt="" className="object-cover h-full w-full" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                          {enrollment.course.instructor.name?.[0] || 'T'}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-slate-900 truncate">{enrollment.course.instructor.name}</p>
                      <p className="text-[9px] font-medium text-slate-400">Instructor</p>
                    </div>
                  </div>

                  <Link href={`/student/courses/${enrollment.course.id}`} className="block text-center w-full bg-slate-50 hover:bg-primary text-slate-600 hover:text-white text-xs font-bold py-3 rounded-xl transition-colors">
                    Continue Learning
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
