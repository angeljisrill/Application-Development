"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function CreateCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    thumbnail: "",
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const course = await res.json();
        toast.success("Course created successfully!");
        router.push(`/teacher/courses/${course.id}`);
      } else {
        const errText = await res.text();
        toast.error(errText || "Something went wrong");
      }
    } catch (error: any) {
      toast.error(error?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Link 
        href="/teacher/courses"
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-bold mb-8 transition-all"
      >
        <ArrowLeft size={20} />
        Back to courses
      </Link>

      <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-slate-900 mb-2">Create New Course</h1>
          <p className="text-slate-500 font-medium">Design your learning path and attract students</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-900 uppercase tracking-widest ml-1">Course Title</label>
            <input 
              required
              type="text"
              placeholder="e.g. Advanced Physics for Beginners"
              className="w-full bg-slate-50 border-none rounded-2xl p-5 text-slate-900 font-medium focus:ring-2 focus:ring-[#0F765E]/20"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-900 uppercase tracking-widest ml-1">Description</label>
            <textarea 
              rows={4}
              placeholder="What will students learn in this course?"
              className="w-full bg-slate-50 border-none rounded-2xl p-5 text-slate-900 font-medium focus:ring-2 focus:ring-[#0F765E]/20 resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-900 uppercase tracking-widest ml-1">Thumbnail URL (Optional)</label>
            <input 
              type="text"
              placeholder="https://example.com/image.jpg"
              className="w-full bg-slate-50 border-none rounded-2xl p-5 text-slate-900 font-medium focus:ring-2 focus:ring-[#0F765E]/20"
              value={formData.thumbnail}
              onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F765E] hover:bg-[#0A5D4A] text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl shadow-[#0F765E]/20 disabled:opacity-70 flex items-center justify-center gap-3"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                <Sparkles size={22} />
                Continue to Content Builder
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
