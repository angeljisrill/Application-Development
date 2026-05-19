"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Plus, BookOpen, FileText, Video, HelpCircle,
  Loader2, ChevronRight, Trash2, Settings, Eye, X, Check,
  ClipboardList, Clock, Tag, PlayCircle, Upload, Link2
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

/* ─── Types ─────────────────────────────────────────── */
interface Option   { text: string; isCorrect: boolean; }
interface Question { text: string; type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK"; options: Option[]; }
interface QuizForm { title: string; duration: string; questions: Question[]; }
interface LessonForm { title: string; videoUrl: string; pdfUrl: string; pdfLink: string; content: string; }

const emptyOption   = (): Option     => ({ text: "", isCorrect: false });
const emptyQuestion = (type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK" = "MULTIPLE_CHOICE"): Question => {
  if (type === "TRUE_FALSE") {
    return { text: "", type, options: [{ text: "True", isCorrect: false }, { text: "False", isCorrect: false }] };
  } else if (type === "FILL_IN_BLANK") {
    return { text: "", type, options: [{ text: "", isCorrect: true }] };
  }
  return { text: "", type, options: [emptyOption(), emptyOption()] };
};
const emptyQuiz     = (): QuizForm   => ({ title: "", duration: "", questions: [emptyQuestion()] });
const emptyLesson   = (): LessonForm => ({ title: "", videoUrl: "", pdfUrl: "", pdfLink: "", content: "" });

/* ─── Component ──────────────────────────────────────── */
export default function CourseBuilderPage() {
  const params  = useParams();
  const router  = useRouter();
  const [course, setCourse]           = useState<any>(null);
  const [loading, setLoading]         = useState(true);

  // Topic modal
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [topicTitle, setTopicTitle]         = useState("");
  const [topicDesc, setTopicDesc]           = useState("");
  const [topicVideo, setTopicVideo]         = useState("");
  const [topicPdf, setTopicPdf]             = useState("");
  const [topicPdfSource, setTopicPdfSource] = useState<"upload" | "link">("link");
  const [savingTopic, setSavingTopic]       = useState(false);

  // Lesson modal
  const [lessonModuleId, setLessonModuleId] = useState<string | null>(null);
  const [lessonForm, setLessonForm]         = useState<LessonForm>(emptyLesson());
  const [savingLesson, setSavingLesson]     = useState(false);
  const [videoSource, setVideoSource]       = useState<"youtube" | "upload" | "link">("youtube");
  const [pdfSource, setPdfSource]           = useState<"upload" | "link">("link");
  const [uploading, setUploading]           = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Quiz modal
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [quizForm, setQuizForm]           = useState<QuizForm>(emptyQuiz());
  const [savingQuiz, setSavingQuiz]       = useState(false);

  useEffect(() => { fetchCourse(); }, []);

  const fetchCourse = async () => {
    try {
      const res = await fetch(`/api/courses/${params.courseId}`);
      if (res.ok) setCourse(await res.json());
    } catch { toast.error("Failed to load course"); }
    finally  { setLoading(false); }
  };

  /* ── Topic helpers ── */
  const handleAddTopic = async () => {
    if (!topicTitle.trim()) return toast.error("Topic title is required");
    setSavingTopic(true);
    try {
      const res = await fetch(`/api/courses/${params.courseId}/topics`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: topicTitle,
          description: topicDesc,
          videoUrl: topicVideo,
          pdfUrl: topicPdf,
        }),
      });
      if (res.ok) {
        toast.success("Topic added!");
        setShowTopicModal(false);
        setTopicTitle(""); setTopicDesc(""); setTopicVideo(""); setTopicPdf(""); setTopicPdfSource("link");
        fetchCourse();
      } else {
        toast.error("Failed to add topic");
      }
    } catch { toast.error("Failed to add topic"); }
    finally  { setSavingTopic(false); }
  };

  const handleDeleteTopic = async (moduleId: string) => {
    if (!confirm("Delete this topic and all its lessons?")) return;
    try {
      const res = await fetch(
        `/api/courses/${params.courseId}/topics?moduleId=${moduleId}`,
        { method: "DELETE" }
      );
      if (res.ok) { toast.success("Topic deleted"); fetchCourse(); }
      else toast.error("Failed to delete topic");
    } catch { toast.error("Failed to delete topic"); }
  };

  const openLessonModal = (moduleId: string) => {
    setLessonModuleId(moduleId);
    setLessonForm(emptyLesson());
    setVideoSource("youtube");
    setPdfSource("link");
    setUploadProgress(0);
  };

  const handleVideoUpload = async (file: File) => {
    if (!file) return;
    setUploading(true);
    setUploadProgress(10);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      setUploadProgress(80);
      if (res.ok) {
        const data = await res.json();
        setLessonForm(p => ({ ...p, videoUrl: data.url }));
        setUploadProgress(100);
        toast.success(`"${file.name}" uploaded!`);
      } else {
        const msg = await res.text();
        toast.error(msg || "Upload failed");
        setUploadProgress(0);
      }
    } catch {
      toast.error("Upload failed");
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const handlePdfUpload = async (file: File) => {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        setLessonForm(p => ({ ...p, pdfUrl: data.url }));
        toast.success(`File uploaded successfully!`);
      } else {
        const errText = await res.text();
        toast.error(errText || "Upload failed");
      }
    } catch {
      toast.error("Upload failed");
    }
  };

  const handleTopicPdfUpload = async (file: File) => {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        setTopicPdf(data.url);
        toast.success(`"${file.name}" uploaded successfully!`);
      } else {
        const errText = await res.text();
        toast.error(errText || "Upload failed");
      }
    } catch {
      toast.error("Upload failed");
    }
  };

  const handleAddLesson = async () => {
    if (!lessonModuleId || !lessonForm.title.trim()) return toast.error("Lesson title is required");
    setSavingLesson(true);
    // Merge pdfLink into pdfUrl if no uploaded file
    const payload = {
      ...lessonForm,
      pdfUrl: lessonForm.pdfUrl || lessonForm.pdfLink || "",
    };
    try {
      const res = await fetch(`/api/modules/${lessonModuleId}/lessons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        fetchCourse();
        toast.success("Lesson added!");
        setLessonModuleId(null);
      } else toast.error("Failed to add lesson");
    } catch { toast.error("Failed to add lesson"); }
    finally { setSavingLesson(false); }
  };

  /* ── Quiz helpers ── */
  const updateQuestion = (qi: number, field: string, value: string) => {
    setQuizForm(prev => {
      const qs = [...prev.questions];
      qs[qi] = { ...qs[qi], [field]: value };
      return { ...prev, questions: qs };
    });
  };

  const updateOption = (qi: number, oi: number, field: string, value: any) => {
    setQuizForm(prev => {
      const qs = [...prev.questions];
      const opts = [...qs[qi].options];
      opts[oi] = { ...opts[oi], [field]: value };
      // If marking correct, unmark others
      if (field === "isCorrect" && value === true) {
        opts.forEach((o, i) => { if (i !== oi) opts[i] = { ...o, isCorrect: false }; });
      }
      qs[qi] = { ...qs[qi], options: opts };
      return { ...prev, questions: qs };
    });
  };

  const addQuestion = (type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK" = "MULTIPLE_CHOICE") =>
    setQuizForm(prev => ({ ...prev, questions: [...prev.questions, emptyQuestion(type)] }));

  const generate30ItemTemplate = () => {
    const qs: Question[] = [];
    for (let i = 0; i < 15; i++) qs.push(emptyQuestion("MULTIPLE_CHOICE"));
    for (let i = 0; i < 15; i++) qs.push(emptyQuestion("TRUE_FALSE"));
    setQuizForm(prev => ({ ...prev, questions: qs }));
    toast.success("Generated 30-item template (15 MC + 15 T/F)!");
  };

  const removeQuestion = (qi: number) =>
    setQuizForm(prev => ({ ...prev, questions: prev.questions.filter((_, i) => i !== qi) }));

  const addOption = (qi: number) =>
    setQuizForm(prev => {
      const qs = [...prev.questions];
      qs[qi] = { ...qs[qi], options: [...qs[qi].options, emptyOption()] };
      return { ...prev, questions: qs };
    });

  const removeOption = (qi: number, oi: number) =>
    setQuizForm(prev => {
      const qs = [...prev.questions];
      qs[qi] = { ...qs[qi], options: qs[qi].options.filter((_, i) => i !== oi) };
      return { ...prev, questions: qs };
    });

  const handleSubmitQuiz = async () => {
    if (!quizForm.title.trim()) return toast.error("Quiz title is required");
    if (quizForm.questions.some(q => !q.text.trim()))
      return toast.error("All questions must have text");
    if (quizForm.questions.some(q => q.options.some(o => !o.text.trim())))
      return toast.error("All options must have text");
    if (quizForm.questions.some(q => !q.options.some(o => o.isCorrect)))
      return toast.error("Each question must have one correct answer");

    setSavingQuiz(true);
    try {
      const res = await fetch(`/api/courses/${params.courseId}/quizzes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quizForm),
      });
      if (res.ok) {
        toast.success("Quiz created!");
        setShowQuizModal(false);
        setQuizForm(emptyQuiz());
        fetchCourse();
      } else {
        const msg = await res.text();
        toast.error(msg || "Failed to create quiz");
      }
    } catch { toast.error("Failed to create quiz"); }
    finally  { setSavingQuiz(false); }
  };

  /* ── Render ── */
  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <Loader2 className="animate-spin text-[#0F765E]" size={40} />
    </div>
  );

  if (!course) return (
    <div className="h-screen flex flex-col items-center justify-center space-y-4">
      <h2 className="text-2xl font-black text-slate-900">Course Not Found</h2>
      <Link href="/teacher/courses" className="text-[#0F765E] font-bold hover:underline">
        Back to course list
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-green-50/30 pb-32">
      {/* ── Hero Banner ── */}
      <div className="bg-gradient-to-r from-[#0F765E] via-[#0d9068] to-[#11a37a] text-white px-8 py-10 shadow-xl shadow-[#0F765E]/20">
        <div className="max-w-6xl mx-auto">
          <Link href="/teacher/courses"
            className="inline-flex items-center gap-2 text-white/70 hover:text-white font-bold transition-all mb-6 text-sm">
            <ArrowLeft size={16} /> Back to My Courses
          </Link>
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div>
              <h1 className="text-3xl lg:text-4xl font-black mb-2 leading-tight">{course.title}</h1>
              <p className="text-white/70 font-medium">Build your curriculum — add topics, lessons, and quizzes</p>
              <div className="flex gap-3 mt-4 flex-wrap">
                <span className="flex items-center gap-1.5 bg-white/15 rounded-xl px-3 py-1.5 text-sm font-bold">
                  <BookOpen size={14} /> {course.modules.length} Topics
                </span>
                <span className="flex items-center gap-1.5 bg-white/15 rounded-xl px-3 py-1.5 text-sm font-bold">
                  <FileText size={14} /> {course.modules.reduce((a: number, m: any) => a + m.lessons.length, 0)} Lessons
                </span>
                <span className="flex items-center gap-1.5 bg-white/15 rounded-xl px-3 py-1.5 text-sm font-bold">
                  <HelpCircle size={14} /> {course.quizzes.length} Quizzes
                </span>
              </div>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link href={`/student/courses/${course.id}`} target="_blank"
                className="flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 px-5 py-2.5 rounded-xl font-bold text-sm transition-all">
                <Eye size={16} /> Preview
              </Link>
              <button className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-slate-900 px-5 py-2.5 rounded-xl font-black text-sm transition-all shadow-lg shadow-black/20">
                <Check size={16} /> Publish Course
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 pt-10">
      <div className="grid gap-10 lg:grid-cols-[1fr,360px]">
        {/* Topics / Modules */}
        <div className="space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
              <Tag className="text-[#0F765E]" size={24} /> Topics
            </h2>
            <button
              onClick={() => setShowTopicModal(true)}
              className="flex items-center gap-2 bg-[#0F765E] hover:bg-[#0A5D4A] text-white px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-lg shadow-[#0F765E]/20">
              <Plus size={16} /> Add Topic
            </button>
          </div>

          <div className="space-y-4">
            {course.modules.length === 0 ? (
              <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-10 text-center">
                <Tag size={36} className="text-slate-200 mx-auto mb-4" />
                <p className="font-bold text-slate-500 mb-1">No topics yet</p>
                <p className="text-sm text-slate-400">Click "Add Topic" to create your first topic.</p>
              </div>
            ) : (
              course.modules.map((module: any, idx: number) => (
                <div key={module.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-6 bg-slate-50/50 flex items-center justify-between border-b border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-lg bg-[#0F765E] text-white flex items-center justify-center font-bold text-sm">
                        {idx + 1}
                      </div>
                      <h3 className="font-bold text-slate-900">{module.title}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openLessonModal(module.id)}
                        className="flex items-center gap-1.5 text-xs font-bold text-[#0F765E] hover:bg-[#0F765E]/10 px-3 py-1.5 rounded-lg transition-all">
                        <Plus size={14} /> Add Lesson
                      </button>
                      <button
                        onClick={() => handleDeleteTopic(module.id)}
                        className="text-slate-400 hover:text-rose-500 p-1.5 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    {module.lessons.length === 0 ? (
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center py-4">
                        No lessons in this topic
                      </p>
                    ) : (
                      module.lessons.map((lesson: any) => (
                        <div key={lesson.id}
                          className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-all group">
                          <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                            <span className="text-sm font-semibold text-slate-700">{lesson.title}</span>
                            {lesson.videoUrl && <PlayCircle size={14} className="text-blue-400" />}
                            {lesson.content && <FileText size={14} className="text-slate-400" />}
                          </div>
                          <button className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-[#0F765E] transition-all">
                            <Settings size={16} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sidebar — Quizzes + Stats */}
        <div className="space-y-8">
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-3">
              <HelpCircle className="text-orange-500" size={20} /> Quizzes &amp; Exams
            </h3>
            <div className="space-y-3 mb-6">
              {course.quizzes.length === 0 ? (
                <p className="text-sm font-medium text-slate-400">No quizzes added yet.</p>
              ) : (
                course.quizzes.map((quiz: any) => (
                  <div key={quiz.id} className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl">
                    <div>
                      <span className="text-sm font-bold text-slate-700">{quiz.title}</span>
                      {quiz.duration && (
                        <span className="ml-2 text-xs text-slate-400 font-medium">{quiz.duration} min</span>
                      )}
                    </div>
                    <ChevronRight size={16} className="text-slate-400" />
                  </div>
                ))
              )}
            </div>
            <button
              onClick={() => { setQuizForm(emptyQuiz()); setShowQuizModal(true); }}
              className="w-full py-3 bg-orange-50 hover:bg-orange-100 text-orange-600 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2">
              <Plus size={16} /> Create Quiz
            </button>
          </div>

          <div className="bg-[#191970] rounded-[2.5rem] p-8 text-white shadow-xl shadow-[#191970]/20">
            <h3 className="text-lg font-bold mb-4">Course Progress</h3>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Total Topics</span>
                <span className="font-bold">{course.modules.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Total Lessons</span>
                <span className="font-bold">{course.modules.reduce((a: number, m: any) => a + m.lessons.length, 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Total Quizzes</span>
                <span className="font-bold">{course.quizzes.length}</span>
              </div>
              <div className="pt-4">
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-400 w-1/3" />
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">DRAFT MODE</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* ─── Topic Modal ───────────────────────────────── */}
      {showTopicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg my-8 relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => { setShowTopicModal(false); setTopicTitle(""); setTopicDesc(""); setTopicVideo(""); setTopicPdf(""); setTopicPdfSource("link"); }}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 transition-colors">
              <X size={22} />
            </button>

            {/* Modal header */}
            <div className="flex items-center gap-3 p-8 pb-0">
              <div className="w-12 h-12 rounded-2xl bg-[#0F765E]/10 flex items-center justify-center shrink-0">
                <Tag className="text-[#0F765E]" size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">Add Topic</h2>
                <p className="text-sm text-slate-500 font-medium">Create a new topic with optional media</p>
              </div>
            </div>

            <div className="p-8 space-y-5">
              {/* Title */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                  Topic Title *
                </label>
                <input
                  autoFocus
                  type="text"
                  placeholder="e.g. Introduction to React Hooks"
                  value={topicTitle}
                  onChange={e => setTopicTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#0F765E]/30 focus:border-[#0F765E] transition-all"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                  Description (optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Brief overview of what this topic covers…"
                  value={topicDesc}
                  onChange={e => setTopicDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-[#0F765E]/30 focus:border-[#0F765E] transition-all resize-none"
                />
              </div>

              {/* Video Link */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <Video size={12} /> Video Link (optional)
                </label>
                <input
                  type="url"
                  placeholder="https://youtube.com/watch?v=... or any video URL"
                  value={topicVideo}
                  onChange={e => setTopicVideo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-red-300/40 focus:border-red-400 transition-all"
                />
                {topicVideo && (() => {
                  const vid = topicVideo.match(/(?:youtu\.be\/|[?&]v=|shorts\/)([a-zA-Z0-9_-]{11})/)?.[1];
                  return vid ? (
                    <div className="mt-2 rounded-xl overflow-hidden border border-slate-100">
                      <img src={`https://img.youtube.com/vi/${vid}/mqdefault.jpg`} alt="preview" className="w-full h-20 object-cover" />
                      <p className="text-[10px] text-emerald-600 font-bold px-3 py-1.5 bg-emerald-50">✓ YouTube video detected</p>
                    </div>
                  ) : (
                    <p className="text-[10px] text-emerald-600 font-bold mt-1.5 px-1">✓ Video link saved</p>
                  );
                })()}
              </div>

              {/* PDF / DOCX Link or Upload */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <FileText size={12} /> PDF / DOCX (optional)
                </label>
                <div className="flex rounded-xl overflow-hidden border border-slate-200 mb-3">
                  <button type="button"
                    onClick={() => { setTopicPdfSource("link"); setTopicPdf(""); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${
                      topicPdfSource === "link" ? "bg-violet-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"
                    }`}>
                    <Link2 size={14} /> File Link
                  </button>
                  <button type="button"
                    onClick={() => { setTopicPdfSource("upload"); setTopicPdf(""); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${
                      topicPdfSource === "upload" ? "bg-blue-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"
                    }`}>
                    <Upload size={14} /> Upload File
                  </button>
                </div>

                {topicPdfSource === "link" ? (
                  <input
                    type="url"
                    placeholder="https://example.com/document.pdf or Google Drive link"
                    value={topicPdf}
                    onChange={e => setTopicPdf(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-violet-400/30 focus:border-violet-400 transition-all"
                  />
                ) : (
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer text-sm font-bold transition-all">
                      <Upload size={16} /> {topicPdf ? "Replace File" : "Upload PDF/Image"}
                      <input type="file" accept=".pdf,image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleTopicPdfUpload(f); }} />
                    </label>
                    {topicPdf && (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-2">
                        <Check size={14} /> File Uploaded
                        <button onClick={() => setTopicPdf("")} className="text-rose-500 ml-2 hover:underline">Remove</button>
                      </span>
                    )}
                  </div>
                )}
                {topicPdf && topicPdfSource === "link" && (
                  <p className="text-[10px] text-emerald-600 font-bold mt-1.5 px-1">✓ Document link saved</p>
                )}
              </div>
            </div>

            <div className="flex gap-3 px-8 pb-8">
              <button
                onClick={() => { setShowTopicModal(false); setTopicTitle(""); setTopicDesc(""); setTopicVideo(""); setTopicPdf(""); setTopicPdfSource("link"); }}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 rounded-2xl font-bold text-slate-600 transition-all">
                Cancel
              </button>
              <button
                onClick={handleAddTopic}
                disabled={savingTopic}
                className="flex-1 py-3 bg-[#0F765E] hover:bg-[#0A5D4A] text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60">
                {savingTopic ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                {savingTopic ? "Saving…" : "Add Topic"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Quiz Modal ────────────────────────────────── */}
      {showQuizModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl my-8 relative animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-8 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center">
                  <ClipboardList className="text-orange-500" size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900">Create Quiz</h2>
                  <p className="text-sm text-slate-500 font-medium">Add questions and set answers</p>
                </div>
              </div>
              <button onClick={() => setShowQuizModal(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors">
                <X size={22} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* Quiz meta */}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Module 1 – Knowledge Check"
                    value={quizForm.title}
                    onChange={e => setQuizForm(p => ({ ...p, title: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <Clock size={12} /> Duration (mins)
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 30"
                    value={quizForm.duration}
                    onChange={e => setQuizForm(p => ({ ...p, duration: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 transition-all"
                  />
                </div>
              </div>

              {/* Questions */}
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest">Questions</h3>
                  <span className="text-xs font-bold text-slate-400">{quizForm.questions.length} question{quizForm.questions.length !== 1 ? "s" : ""}</span>
                </div>

                {quizForm.questions.map((q, qi) => (
                  <div key={qi} className="bg-slate-50 rounded-3xl p-6 border border-slate-100 space-y-4">
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                        {qi + 1}
                      </span>
                        <select
                          value={q.type}
                          onChange={e => {
                            const newType = e.target.value as "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
                            setQuizForm(prev => {
                              const qs = [...prev.questions];
                              qs[qi] = emptyQuestion(newType);
                              qs[qi].text = q.text; // preserve text
                              return { ...prev, questions: qs };
                            });
                          }}
                          className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:ring-2 focus:ring-orange-400/30"
                        >
                          <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                          <option value="TRUE_FALSE">True / False</option>
                          <option value="FILL_IN_BLANK">Fill in Blank</option>
                        </select>
                      
                      <input
                        type="text"
                        placeholder="Enter question text…"
                        value={q.text}
                        onChange={e => updateQuestion(qi, "text", e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400 transition-all"
                      />
                      {quizForm.questions.length > 1 && (
                        <button onClick={() => removeQuestion(qi)}
                          className="text-slate-400 hover:text-rose-500 mt-2 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>

                    <div className="ml-10 space-y-2">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                        Options — click ✓ to mark correct
                      </p>
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                        <div className="flex items-center gap-2">
                          {q.type === "FILL_IN_BLANK" ? (
                            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center shrink-0">
                               <Check size={14} className="text-white" strokeWidth={3} />
                            </div>
                          ) : (
                            <button
                              onClick={() => updateOption(qi, oi, "isCorrect", true)}
                              className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all shrink-0 ${
                                opt.isCorrect
                                  ? "bg-emerald-500 border-emerald-500 text-white"
                                  : "border-slate-200 text-slate-300 hover:border-emerald-400"
                              }`}>
                              <Check size={14} strokeWidth={3} />
                            </button>
                          )}
                          <input
                            type="text"
                            placeholder={q.type === "FILL_IN_BLANK" ? "Enter correct answer" : `Option ${oi + 1}`}
                            value={opt.text}
                            disabled={q.type === "TRUE_FALSE"}
                            onChange={e => updateOption(qi, oi, "text", e.target.value)}
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-orange-400/20 focus:border-orange-300 transition-all disabled:bg-slate-100 disabled:text-slate-500"
                          />
                          {q.type === "MULTIPLE_CHOICE" && q.options.length > 2 && (
                            <button onClick={() => removeOption(qi, oi)}
                              className="text-slate-300 hover:text-rose-400 transition-colors">
                              <X size={14} />
                            </button>
                            )}
                        </div>
                        </div>
                      ))}
                      {q.type === "MULTIPLE_CHOICE" && q.options.length < 5 && (
                        <button onClick={() => addOption(qi)}
                          className="ml-9 text-xs font-bold text-slate-400 hover:text-[#0F765E] flex items-center gap-1 mt-1 transition-colors">
                          <Plus size={12} /> Add option
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <div className="flex gap-3">
                  <button
                    onClick={() => addQuestion("MULTIPLE_CHOICE")}
                    className="flex-1 py-3.5 border-2 border-dashed border-orange-200 rounded-[1.5rem] text-orange-400 hover:border-orange-400 hover:text-orange-500 transition-all font-bold flex items-center justify-center gap-2 text-sm">
                    <Plus size={16} /> Add Question
                  </button>
                  <button
                    onClick={generate30ItemTemplate}
                    className="flex-1 py-3.5 bg-orange-100 rounded-[1.5rem] text-orange-600 hover:bg-orange-200 transition-all font-bold flex items-center justify-center gap-2 text-sm">
                    <ClipboardList size={16} /> Generate 30 Items (15 MC + 15 T/F)
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-8 pt-0">
              <button
                onClick={() => setShowQuizModal(false)}
                className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 rounded-2xl font-bold text-slate-600 transition-all">
                Cancel
              </button>
              <button
                onClick={handleSubmitQuiz}
                disabled={savingQuiz}
                className="flex-1 py-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60">
                {savingQuiz ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                {savingQuiz ? "Saving…" : "Create Quiz"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ─── Lesson Modal ───────────────────────────────── */}
      {lessonModuleId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg p-8 relative animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setLessonModuleId(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 transition-colors">
              <X size={22} />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                <FileText className="text-blue-500" size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">Add Lesson</h2>
                <p className="text-sm text-slate-500 font-medium">Add a title, video, and optional notes</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Lesson Title *</label>
                <input
                  autoFocus
                  type="text"
                  placeholder="e.g. Introduction to Variables"
                  value={lessonForm.title}
                  onChange={e => setLessonForm(p => ({ ...p, title: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && handleAddLesson()}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 transition-all"
                />
              </div>

              {/* Video source toggle */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Video (optional)</label>
                <div className="flex rounded-xl overflow-hidden border border-slate-200 mb-3">
                  <button
                    type="button"
                    onClick={() => { setVideoSource("youtube"); setLessonForm(p => ({ ...p, videoUrl: "" })); setUploadProgress(0); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${
                      videoSource === "youtube"
                        ? "bg-red-500 text-white"
                        : "bg-white text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <PlayCircle size={14} /> YouTube
                  </button>
                  <button
                    type="button"
                    onClick={() => { setVideoSource("link"); setLessonForm(p => ({ ...p, videoUrl: "" })); setUploadProgress(0); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${
                      videoSource === "link"
                        ? "bg-emerald-500 text-white"
                        : "bg-white text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Link2 size={14} /> Video Link
                  </button>
                  <button
                    type="button"
                    onClick={() => { setVideoSource("upload"); setLessonForm(p => ({ ...p, videoUrl: "" })); setUploadProgress(0); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${
                      videoSource === "upload"
                        ? "bg-blue-500 text-white"
                        : "bg-white text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Upload size={14} /> Upload File
                  </button>
                </div>

                {videoSource === "youtube" ? (
                  <div>
                    <input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
                      value={lessonForm.videoUrl}
                      onChange={e => setLessonForm(p => ({ ...p, videoUrl: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-red-300/40 focus:border-red-400 transition-all"
                    />
                    {lessonForm.videoUrl && (() => {
                      const vid = lessonForm.videoUrl.match(/(?:youtu\.be\/|[?&]v=|shorts\/)([a-zA-Z0-9_-]{11})/)?.[1];
                      return vid ? (
                        <div className="mt-2 rounded-xl overflow-hidden border border-slate-100">
                          <img src={`https://img.youtube.com/vi/${vid}/mqdefault.jpg`} alt="preview" className="w-full h-24 object-cover" />
                          <p className="text-[10px] text-emerald-600 font-bold px-3 py-1.5 bg-emerald-50">✓ Valid YouTube video — will be embedded for students</p>
                        </div>
                      ) : (
                        <p className="text-[10px] text-orange-500 font-medium mt-1.5 px-1">⚠ Doesn&apos;t look like a YouTube link</p>
                      );
                    })()}
                  </div>
                ) : videoSource === "link" ? (
                  <div>
                    <input
                      type="url"
                      placeholder="https://example.com/video.mp4 or any direct video URL"
                      value={lessonForm.videoUrl}
                      onChange={e => setLessonForm(p => ({ ...p, videoUrl: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-400/30 focus:border-emerald-400 transition-all"
                    />
                    {lessonForm.videoUrl && (
                      <p className="text-[10px] text-emerald-600 font-bold mt-1.5 px-1">✓ Direct video link saved</p>
                    )}
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="video-upload"
                      className={`flex flex-col items-center justify-center gap-3 w-full border-2 border-dashed rounded-2xl py-8 cursor-pointer transition-all ${
                        uploading ? "border-blue-300 bg-blue-50" :
                        lessonForm.videoUrl ? "border-emerald-300 bg-emerald-50" :
                        "border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/40"
                      }`}
                    >
                      {uploading ? (
                        <>
                          <Loader2 size={28} className="animate-spin text-blue-500" />
                          <div className="w-40 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div className="h-full bg-blue-500 transition-all duration-300 rounded-full" style={{ width: `${uploadProgress}%` }} />
                          </div>
                          <p className="text-xs font-bold text-blue-500">Uploading... {uploadProgress}%</p>
                        </>
                      ) : lessonForm.videoUrl ? (
                        <>
                          <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center">
                            <Check size={24} className="text-emerald-600" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold text-emerald-700">Video uploaded!</p>
                            <p className="text-[10px] text-emerald-500 font-medium mt-0.5">{lessonForm.videoUrl.split("/").pop()}</p>
                          </div>
                          <button
                            type="button"
                            onClick={e => { e.preventDefault(); setLessonForm(p => ({ ...p, videoUrl: "" })); setUploadProgress(0); }}
                            className="text-[10px] text-slate-400 hover:text-rose-500 font-bold underline"
                          >Remove</button>
                        </>
                      ) : (
                        <>
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
                            <Upload size={22} className="text-slate-400" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold text-slate-600">Click to upload a video</p>
                            <p className="text-[10px] text-slate-400 font-medium mt-0.5">MP4, WebM, MOV — max 200 MB</p>
                          </div>
                        </>
                      )}
                    </label>
                    <input
                      id="video-upload"
                      type="file"
                      accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-matroska"
                      className="hidden"
                      disabled={uploading}
                      onChange={e => { const f = e.target.files?.[0]; if (f) handleVideoUpload(f); }}
                    />
                  </div>
                )}
              </div>

              {/* PDF / Image Section */}
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Document or Image (optional)</label>
                {/* Source toggle */}
                <div className="flex rounded-xl overflow-hidden border border-slate-200 mb-3">
                  <button type="button"
                    onClick={() => { setPdfSource("link"); setLessonForm(p => ({ ...p, pdfUrl: "" })); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${
                      pdfSource === "link" ? "bg-violet-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"
                    }`}>
                    <Link2 size={14} /> File Link
                  </button>
                  <button type="button"
                    onClick={() => { setPdfSource("upload"); setLessonForm(p => ({ ...p, pdfLink: "" })); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold transition-all ${
                      pdfSource === "upload" ? "bg-blue-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"
                    }`}>
                    <Upload size={14} /> Upload File
                  </button>
                </div>

                {pdfSource === "link" ? (
                  <input
                    type="url"
                    placeholder="https://example.com/document.pdf or image.png"
                    value={lessonForm.pdfLink}
                    onChange={e => setLessonForm(p => ({ ...p, pdfLink: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-violet-400/30 focus:border-violet-400 transition-all"
                  />
                ) : (
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer text-sm font-bold transition-all">
                      <Upload size={16} /> {lessonForm.pdfUrl ? "Replace File" : "Upload PDF/Image"}
                      <input type="file" accept=".pdf,image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handlePdfUpload(f); }} />
                    </label>
                    {lessonForm.pdfUrl && (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-2">
                        <Check size={14} /> File Uploaded
                        <button onClick={() => setLessonForm(p => ({...p, pdfUrl: ""}))} className="text-rose-500 ml-2 hover:underline">Remove</button>
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Text Content (optional)</label>
                <textarea
                  rows={4}
                  placeholder="Add notes, instructions or lesson text..."
                  value={lessonForm.content}
                  onChange={e => setLessonForm(p => ({ ...p, content: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 transition-all resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setLessonModuleId(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 rounded-2xl font-bold text-slate-600 transition-all">
                Cancel
              </button>
              <button
                onClick={handleAddLesson}
                disabled={savingLesson}
                className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60">
                {savingLesson ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                {savingLesson ? "Saving…" : "Add Lesson"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
