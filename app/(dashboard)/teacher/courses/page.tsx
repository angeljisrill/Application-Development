"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, BookOpen, Users, MoreVertical, Edit, Trash } from "lucide-react";
import { toast } from "sonner";
import { CourseThumbnail } from "@/components/dashboard/CourseThumbnail";

export default function TeacherCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/courses");
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (error) {
      toast.error("Failed to fetch courses");
    } finally {
      setLoading(false);
    }
  };

  const deleteCourse = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return;

    try {
      const res = await fetch(`/api/courses/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Course deleted");
        fetchCourses();
      }
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900">My Courses</h1>
          <p className="text-slate-500 font-medium">Manage your curriculum and content</p>
        </div>
        <Link 
          href="/teacher/courses/create"
          className="flex items-center gap-2 bg-[#0F765E] hover:bg-[#0A5D4A] text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-[#0F765E]/20"
        >
          <Plus size={20} />
          Create Course
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-100 rounded-3xl" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-12 text-center border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <BookOpen size={40} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No Courses Created</h3>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto font-medium">
            Start by creating your first course to share your knowledge with students.
          </p>
          <Link 
            href="/teacher/courses/create"
            className="text-[#0F765E] font-bold hover:underline"
          >
            Create your first course →
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div key={course.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 group hover:shadow-md transition-all">
              <div className="aspect-video w-full rounded-2xl bg-slate-100 mb-4 overflow-hidden relative">
                <CourseThumbnail url={course.thumbnail} title={course.title} />
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex gap-2">
                    <Link 
                      href={`/teacher/courses/${course.id}`}
                      className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-slate-600 hover:text-[#0F765E]"
                    >
                      <Edit size={18} />
                    </Link>
                    <button 
                      onClick={() => deleteCourse(course.id)}
                      className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-slate-600 hover:text-rose-500"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                </div>
              </div>
              <h3 className="font-bold text-slate-900 mb-3 line-clamp-1">{course.title}</h3>
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><Users size={14} /> {course._count.enrollments} Students</span>
                <span className="flex items-center gap-1.5"><BookOpen size={14} /> {course._count.modules} Modules</span>
              </div>
              <Link 
                href={`/teacher/courses/${course.id}`}
                className="mt-5 w-full flex items-center justify-center py-3 bg-slate-50 hover:bg-[#0F765E]/10 hover:text-[#0F765E] rounded-xl text-sm font-bold transition-all"
              >
                Manage Content
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
