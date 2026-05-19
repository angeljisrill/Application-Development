"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft, Loader2, PlayCircle, Lock, CheckCircle,
  Clock, FileText, HelpCircle, ChevronRight, Video, Tag
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { CourseThumbnail } from "@/components/dashboard/CourseThumbnail";

export default function StudentCoursePage() {
  const params = useParams();
  const courseId = Array.isArray(params.courseId) ? params.courseId[0] : params.courseId as string;

  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [activeLesson, setActiveLesson] = useState<any>(null);

  useEffect(() => { fetchCourse(); }, []);

  const fetchCourse = async () => {
    try {
      const [courseRes, enrollRes] = await Promise.all([
        fetch(`/api/courses/${courseId}`),
        fetch("/api/enrollments"),
      ]);
      if (courseRes.ok) {
        const data = await courseRes.json();
        setCourse(data);
      } else {
        toast.error("Failed to load course");
      }
      if (enrollRes.ok) {
        const enrollments = await enrollRes.json();
        setEnrolled(enrollments.some((e: any) => e.courseId === courseId));
      }
    } catch {
      toast.error("Failed to load course");
    } finally {
      setLoading(false);
    }
  };

  const onEnroll = async () => {
    setEnrolling(true);
    try {
      const res = await fetch("/api/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      if (res.ok) {
        setEnrolled(true);
        toast.success("Enrolled successfully!");
      } else {
        toast.error(await res.text());
      }
    } catch {
      toast.error("Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  // Converts any YouTube URL to embed format
  const toEmbedUrl = (url: string): string => {
    if (!url) return "";
    // Already an embed URL
    if (url.includes("youtube.com/embed/")) return url;
    // youtu.be/VIDEO_ID
    const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
    // youtube.com/watch?v=VIDEO_ID
    const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
    // youtube.com/shorts/VIDEO_ID
    const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return `https://www.youtube.com/embed/${shortsMatch[1]}`;
    // Return as-is if none match (direct video URL etc.)
    return url;
  };

  const isImageUrl = (url: string): boolean => {
    if (!url) return false;
    const cleanUrl = url.split("?")[0].toLowerCase();
    return cleanUrl.endsWith(".png") ||
      cleanUrl.endsWith(".jpg") ||
      cleanUrl.endsWith(".jpeg") ||
      cleanUrl.endsWith(".gif") ||
      cleanUrl.endsWith(".webp") ||
      cleanUrl.endsWith(".svg");
  };

  if (loading) return (
    <div className="flex items-center justify-center" style={{ height: "calc(100vh - 2rem)" }}>
      <Loader2 className="animate-spin text-[#0F765E]" size={40} />
    </div>
  );

  if (!course) return (
    <div className="flex flex-col items-center justify-center gap-4" style={{ height: "calc(100vh - 2rem)" }}>
      <p className="text-slate-500 font-bold text-lg">Course not found.</p>
      <Link href="/student/courses" className="text-[#0F765E] font-bold hover:underline flex items-center gap-2">
        <ArrowLeft size={16} /> Back to My Courses
      </Link>
    </div>
  );

  const totalLessons = course.modules?.reduce((a: number, m: any) => a + (m.lessons?.length ?? 0), 0) ?? 0;
  const totalQuizzes = course.quizzes?.length ?? 0;

  return (
    <div
      className="flex flex-col md:flex-row bg-slate-50/50"
      style={{ height: "calc(100vh - 2rem)" }}
    >
      {/* ─── Course Sidebar ─── */}
      <div className="w-full h-[40vh] md:w-[300px] md:h-full shrink-0 border-b md:border-b-0 md:border-r border-slate-100 bg-white flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 shrink-0">
          <Link
            href="/student/courses"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-800 font-bold text-sm mb-4 transition-all"
          >
            <ArrowLeft size={15} /> My Courses
          </Link>
          <h1 className="text-base font-black text-slate-900 leading-tight">{course.title}</h1>
          {enrolled && (
            <p className="text-[11px] text-slate-400 font-medium mt-1">
              {totalLessons} lesson{totalLessons !== 1 ? "s" : ""}
              {totalQuizzes > 0 ? ` · ${totalQuizzes} quiz${totalQuizzes !== 1 ? "zes" : ""}` : ""}
            </p>
          )}
        </div>

        {/* Scrollable list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">

          {/* Topics & Lessons */}
          {course.modules?.length > 0 ? course.modules.map((module: any, idx: number) => (
            <div key={module.id}>
              <button
                disabled={!enrolled}
                onClick={() => enrolled && setActiveLesson({ ...module, type: "module" })}
                className={`w-full flex items-center justify-between px-2 mb-1.5 rounded-lg transition-all text-left ${activeLesson?.id === module.id && activeLesson?.type === "module"
                  ? "bg-[#0F765E]/10"
                  : enrolled ? "hover:bg-slate-100" : ""
                  }`}
              >
                <p className={`text-[10px] py-1.5 font-black uppercase tracking-widest ${activeLesson?.id === module.id && activeLesson?.type === "module" ? "text-[#0F765E]" : "text-slate-400"}`}>
                  Topic {idx + 1}: {module.title}
                </p>
                {(module.videoUrl || module.pdfUrl || module.description) && enrolled && (
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0">
                    {module.videoUrl && <Video size={10} />}
                    {module.pdfUrl && <FileText size={10} />}
                  </span>
                )}
              </button>
              <div className="space-y-0.5">
                {module.lessons?.length > 0 ? module.lessons.map((lesson: any) => (
                  <button
                    key={lesson.id}
                    disabled={!enrolled}
                    onClick={() => enrolled && setActiveLesson({ ...lesson, type: "lesson" })}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${activeLesson?.id === lesson.id
                      ? "bg-[#0F765E] text-white shadow-md shadow-[#0F765E]/20"
                      : enrolled
                        ? "hover:bg-slate-100 text-slate-700"
                        : "text-slate-300 cursor-not-allowed"
                      }`}
                  >
                    {enrolled
                      ? lesson.videoUrl
                        ? <Video size={15} className="shrink-0" />
                        : <FileText size={15} className="shrink-0" />
                      : <Lock size={13} className="shrink-0" />
                    }
                    <span className="text-sm font-semibold truncate">{lesson.title}</span>
                  </button>
                )) : (
                  <p className="px-3 py-1 text-xs text-slate-300 font-medium">No lessons yet</p>
                )}
              </div>
            </div>
          )) : (
            <p className="px-3 py-4 text-xs text-slate-400 font-medium text-center">No modules added yet</p>
          )}

          {/* Quizzes */}
          {totalQuizzes > 0 && (
            <div>
              <p className="px-2 mb-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Quizzes &amp; Assessments
              </p>
              <div className="space-y-0.5">
                {course.quizzes.map((quiz: any) =>
                  enrolled ? (
                    <Link
                      key={quiz.id}
                      href={`/student/courses/${courseId}/quiz/${quiz.id}`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:bg-orange-50 text-slate-700 group"
                    >
                      <HelpCircle size={15} className="text-orange-400 shrink-0" />
                      <span className="text-sm font-semibold truncate flex-1">{quiz.title}</span>
                      {quiz.duration && (
                        <span className="text-[10px] font-bold text-slate-300 shrink-0 flex items-center gap-0.5">
                          <Clock size={10} />{quiz.duration}m
                        </span>
                      )}
                      <ChevronRight size={13} className="text-slate-300 group-hover:text-orange-400 shrink-0" />
                    </Link>
                  ) : (
                    <div
                      key={quiz.id}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 cursor-not-allowed"
                    >
                      <Lock size={13} className="shrink-0" />
                      <span className="text-sm font-semibold truncate">{quiz.title}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="flex-1 overflow-y-auto">
        {!enrolled ? (
          /* Enroll CTA */
          <div className="flex flex-col items-center justify-center p-10 text-center h-full max-w-xl mx-auto">
            <div className="w-full aspect-video rounded-[2rem] bg-slate-100 mb-8 flex items-center justify-center overflow-hidden relative">
              <CourseThumbnail url={course.thumbnail} title={course.title} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-3">Start Learning This Course</h2>
            <p className="text-slate-500 font-medium mb-8 leading-relaxed text-sm text-justify">
              {course.description || "Enroll to unlock all lessons, topics, and quizzes."}
            </p>
            <button
              onClick={onEnroll}
              disabled={enrolling}
              className="bg-[#0F765E] hover:bg-[#0A5D4A] text-white px-10 py-4 rounded-[1.5rem] font-black text-base transition-all shadow-xl shadow-[#0F765E]/20 flex items-center gap-3 disabled:opacity-70"
            >
              {enrolling ? <Loader2 size={20} className="animate-spin" /> : "Enroll Now — Free"}
            </button>
          </div>
        ) : activeLesson?.type === "lesson" || activeLesson?.type === "module" ? (
          /* Lesson or Topic view */
          <div className="p-8 max-w-4xl mx-auto space-y-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900 mb-2">
                {activeLesson.type === "module" ? "Topic Overview: " : ""}{activeLesson.title}
              </h2>
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${activeLesson.type === "module" ? "bg-purple-50 text-purple-600" : "bg-emerald-50 text-emerald-600"
                  }`}>
                  <CheckCircle size={13} /> {activeLesson.type === "module" ? "Topic" : "Lesson"}
                </span>
                {activeLesson.videoUrl && (
                  <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 px-3 py-1.5 rounded-full text-xs font-bold">
                    <Video size={13} /> Video
                  </span>
                )}
                {activeLesson.pdfUrl && (
                  <span className="inline-flex items-center gap-1.5 bg-violet-50 text-violet-600 px-3 py-1.5 rounded-full text-xs font-bold">
                    <FileText size={13} /> Document
                  </span>
                )}
              </div>
            </div>

            {activeLesson.videoUrl && (() => {
              const embedUrl = toEmbedUrl(activeLesson.videoUrl);
              return (
                <div className="space-y-3">
                  <div className="aspect-video w-full rounded-[2rem] bg-black overflow-hidden shadow-2xl">
                    <iframe
                      key={embedUrl}
                      src={embedUrl}
                      className="w-full h-full border-0"
                      allowFullScreen
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                  <a
                    href={activeLesson.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-blue-500 font-medium transition-colors"
                  >
                    <Video size={12} /> Open in YouTube ↗
                  </a>
                </div>
              );
            })()}

            {activeLesson.pdfUrl && (
              <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm space-y-4">
                {isImageUrl(activeLesson.pdfUrl) ? (
                  <div className="space-y-3">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                      <FileText size={12} /> Image Attachment
                    </p>
                    <div className="rounded-2xl overflow-hidden border border-slate-100 max-h-[500px] flex justify-center bg-slate-50">
                      <img
                        src={activeLesson.pdfUrl}
                        alt="Lesson Attachment"
                        className="object-contain max-h-[500px] w-auto h-auto"
                      />
                    </div>
                    <a
                      href={activeLesson.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-blue-500 font-medium transition-colors"
                    >
                      Open full image ↗
                    </a>
                  </div>
                ) : (
                  <div className="text-center py-4 space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto">
                      <FileText className="text-violet-500" size={32} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Document Attached</h3>
                      <p className="text-sm text-slate-500 font-medium mt-1">Review the provided material for this section.</p>
                    </div>
                    <a
                      href={activeLesson.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-violet-500 hover:bg-violet-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-violet-500/20"
                    >
                      <FileText size={16} /> Open Document
                    </a>
                  </div>
                )}
              </div>
            )}

            {activeLesson.content ? (
              <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm prose prose-slate max-w-none text-justify">
                <div dangerouslySetInnerHTML={{ __html: activeLesson.content }} />
              </div>
            ) : activeLesson.description ? (
              <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm">
                <p className="text-slate-700 leading-relaxed font-medium text-justify">{activeLesson.description}</p>
              </div>
            ) : !activeLesson.videoUrl && !activeLesson.pdfUrl ? (
              <div className="p-10 bg-white rounded-2xl border border-slate-100 text-center">
                <FileText size={40} className="text-slate-200 mx-auto mb-3" />
                <p className="text-slate-400 font-bold text-sm">No content for this section yet.</p>
              </div>
            ) : null}
          </div>
        ) : (
          /* Nothing selected */
          <div className="flex flex-col items-center justify-center h-full text-center p-8 opacity-50">
            <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-5">
              <PlayCircle size={40} className="text-slate-300" />
            </div>
            <h2 className="text-xl font-black text-slate-900 mb-2">Select a lesson or quiz</h2>
            <p className="text-slate-400 font-medium text-sm">Choose from the sidebar to begin learning.</p>
          </div>
        )}
      </div>
    </div>
  );
}
