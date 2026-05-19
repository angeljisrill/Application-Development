"use client";

import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, BookOpen, Clock, Users, PlayCircle, Star } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { CourseThumbnail } from "@/components/dashboard/CourseThumbnail";

export default function StudentExplorePage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/courses/explore");
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (error) {
      toast.error("Failed to fetch catalog");
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.instructor.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-7xl mx-auto space-y-12">
      {/* Search Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="max-w-md">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-3">Explore Knowledge</h1>
          <p className="text-slate-500 font-medium leading-relaxed">Discover new horizons and advance your career with our expert-led courses.</p>
        </div>
        <div className="flex w-full lg:w-auto items-center gap-4">
          <div className="flex-1 lg:w-80 relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search subjects or teachers..." 
              className="w-full bg-white border border-slate-100 rounded-2xl py-4 pl-12 pr-5 text-sm font-bold shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0F765E]/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="h-14 w-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 shadow-sm hover:text-[#0F765E] transition-all">
            <SlidersHorizontal size={20} />
          </button>
        </div>
      </div>

      {/* Featured Categories (Visual Only) */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {["All Subjects", "Web Development", "Artificial Intelligence", "Data Science", "Marketing", "UI/UX Design", "Business"].map((cat, i) => (
          <button 
            key={i}
            className={`whitespace-nowrap px-6 py-3 rounded-2xl text-sm font-bold border transition-all ${
              i === 0 
                ? "bg-[#0F765E] text-white border-[#0F765E] shadow-lg shadow-[#0F765E]/20" 
                : "bg-white text-slate-500 border-slate-100 hover:bg-slate-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 bg-slate-100 rounded-[2.5rem] animate-pulse" />
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
           <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search size={40} className="text-slate-300" />
           </div>
           <h3 className="text-xl font-bold text-slate-900">No courses found</h3>
           <p className="text-slate-400 mt-2">Try adjusting your search criteria.</p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <div key={course.id} className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-black/5 transition-all group flex flex-col">
              <div className="aspect-[4/3] w-full rounded-3xl bg-slate-50 mb-6 overflow-hidden relative">
                <CourseThumbnail 
                  url={course.thumbnail} 
                  title={course.title} 
                  className="group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute top-4 left-4">
                  <span className="bg-white/90 backdrop-blur-sm text-[#0F765E] text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                    {course.instructor.name.split(' ')[0]}
                  </span>
                </div>
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-1 mb-2 text-yellow-400">
                   {[1, 2, 3, 4, 5].map(i => <Star key={i} size={12} fill="currentColor" />)}
                   <span className="text-[10px] font-bold text-slate-400 ml-1">(4.8)</span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-3 group-hover:text-[#0F765E] transition-colors line-clamp-2 leading-tight">
                  {course.title}
                </h3>
                
                <div className="flex items-center gap-4 text-xs font-bold text-slate-400 mb-6">
                   <span className="flex items-center gap-1.5"><PlayCircle size={14} /> {course._count.modules} modules</span>
                   <span className="flex items-center gap-1.5"><Users size={14} /> {course._count.enrollments}</span>
                </div>
              </div>

              <Link 
                href={`/student/courses/${course.id}`}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 group-hover:bg-[#0F765E] transition-all shadow-lg"
              >
                View Course Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
