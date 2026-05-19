import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookOpen, Users, LayoutGrid } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";

export default async function AdminCoursesPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const courses = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      instructor: { select: { name: true, email: true } },
      _count: { select: { enrollments: true, modules: true, quizzes: true } },
    },
  });

  return (
    <div className="animate-in p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
      <DashboardHeader />

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900">All Courses</h1>
          <p className="text-slate-500 font-medium mt-1">
            {courses.length} course{courses.length !== 1 ? "s" : ""} on the platform
          </p>
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-16 text-center border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen size={40} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No Courses Yet</h3>
          <p className="text-slate-500 font-medium">
            Courses created by teachers will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left border-b border-slate-100">
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Course</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Instructor</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1"><Users size={12} /> Enrolled</span>
                  </th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1"><LayoutGrid size={12} /> Modules</span>
                  </th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Quizzes</th>
                  <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-[#0F765E]/10 flex items-center justify-center shrink-0">
                          <BookOpen size={18} className="text-[#0F765E]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 line-clamp-1">{course.title}</p>
                          {course.description && (
                            <p className="text-xs text-slate-400 font-medium line-clamp-1 mt-0.5">
                              {course.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 uppercase">
                          {course.instructor.name?.[0] || "T"}
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
                          {course.instructor.name || course.instructor.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-lg">
                        <Users size={11} /> {course._count.enrollments}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-sm font-bold text-slate-700">{course._count.modules}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-sm font-bold text-slate-700">{course._count.quizzes}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-xs font-medium text-slate-400">
                        {new Date(course.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
