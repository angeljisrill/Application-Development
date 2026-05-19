"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Timer,
  ShieldCheck,
  ChevronRight
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function QuizTakingPage() {
  const params = useParams();
  const courseId = Array.isArray(params.courseId) ? params.courseId[0] : params.courseId as string;
  const quizId   = Array.isArray(params.quizId)   ? params.quizId[0]   : params.quizId   as string;
  const router = useRouter();
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  // Anti-cheating states
  const [tabSwitches, setTabSwitches] = useState(0);

  useEffect(() => {
    fetchQuiz();

    const handleVisibilityChange = () => {
      if (document.hidden && !submitted) {
        setTabSwitches(prev => prev + 1);
        toast.warning("Warning: Tab switching is monitored during exams!");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [submitted]);

  const fetchQuiz = async () => {
    try {
      const res = await fetch(`/api/courses/${courseId}/quizzes/${quizId}`);
      if (res.ok) {
        setQuiz(await res.json());
      } else {
        toast.error("Quiz not found");
      }
    } catch {
      toast.error("Failed to load quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (questionId: string, optionId: string) => {
    setAnswers({ ...answers, [questionId]: optionId });
  };

  const onSubmit = async () => {
    if (Object.keys(answers).length < quiz.questions.length) {
      if (!confirm("You haven't answered all questions. Submit anyway?")) return;
    }

    setSubmitting(true);

    // Calculate score
    let correct = 0;
    quiz.questions.forEach((q: any) => {
      const selectedOption = q.options.find((o: any) => o.id === answers[q.id]);
      if (selectedOption?.isCorrect) correct++;
    });
    
    const finalScore = (correct / quiz.questions.length) * 100;
    const riskScore = tabSwitches > 2 ? 0.8 : tabSwitches > 0 ? 0.3 : 0;

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: quiz.id,
          score: finalScore,
          tabSwitches,
          riskScore,
        }),
      });

      if (res.ok) {
        setScore(finalScore);
        setSubmitted(true);
        toast.success("Exam submitted successfully!");
      } else {
        toast.error("Submission failed");
      }
    } catch (error) {
      toast.error("Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <Loader2 className="animate-spin text-[#0F765E]" size={40} />
    </div>
  );

  if (submitted) return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-500">
      <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-8">
        <CheckCircle2 size={48} />
      </div>
      <h1 className="text-4xl font-black text-slate-900 mb-4">Quiz Completed!</h1>
      <p className="text-slate-500 font-medium mb-10">You have successfully submitted your answers.</p>
      
      <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm mb-12 min-w-[300px]">
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Your Result</p>
        <p className="text-6xl font-black text-[#0F765E] mb-2">{score.toFixed(0)}%</p>
        <p className="text-sm font-bold text-slate-500">{score >= 60 ? "Great job! You passed." : "Keep studying and try again!"}</p>
      </div>

      <Link 
        href={`/student/courses/${courseId}`}
        className="bg-[#191970] text-white px-10 py-4 rounded-2xl font-bold hover:bg-[#111155] transition-all flex items-center gap-2"
      >
        <ArrowLeft size={18} />
        Return to Course
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 p-8">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Exam Header */}
        <div className="flex items-center justify-between bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <div className="flex items-center gap-6">
             <div className="bg-orange-100 text-orange-600 w-14 h-14 rounded-2xl flex items-center justify-center">
                <Timer size={28} />
             </div>
             <div>
                <h1 className="text-2xl font-black text-slate-900">{quiz.title}</h1>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Ongoing Examination</p>
             </div>
           </div>
           <div className="hidden md:flex items-center gap-3 bg-emerald-50 text-emerald-600 px-5 py-2.5 rounded-2xl border border-emerald-100">
              <ShieldCheck size={18} />
              <span className="text-xs font-black tracking-widest">AI MONITORING ACTIVE</span>
           </div>
        </div>

        {/* Questions */}
        <div className="space-y-8">
          {quiz.questions.map((question: any, qIdx: number) => (
            <div key={question.id} className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm space-y-8">
              <div className="flex gap-6">
                <span className="text-4xl font-black text-slate-100">{qIdx + 1}.</span>
                <h3 className="text-xl font-bold text-slate-900 pt-2 leading-relaxed">{question.text}</h3>
              </div>

              <div className="grid gap-4 ml-12">
                {question.options.map((option: any) => (
                  <button
                    key={option.id}
                    onClick={() => handleOptionSelect(question.id, option.id)}
                    className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all text-left font-bold ${
                      answers[question.id] === option.id
                        ? "bg-[#0F765E]/5 border-[#0F765E] text-[#0F765E]"
                        : "bg-slate-50 border-transparent text-slate-600 hover:border-slate-200"
                    }`}
                  >
                    <span>{option.text}</span>
                    {answers[question.id] === option.id && <div className="w-5 h-5 rounded-full bg-[#0F765E] flex items-center justify-center">
                       <CheckCircle2 size={12} className="text-white" />
                    </div>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Submit Section */}
        <div className="flex flex-col items-center gap-6 pt-10 pb-32">
           <div className="flex items-center gap-3 text-slate-400 font-bold text-sm">
              <AlertCircle size={18} />
              <span>Review your answers before final submission</span>
           </div>
           <button
             onClick={onSubmit}
             disabled={submitting}
             className="bg-[#0F765E] hover:bg-[#0A5D4A] text-white px-16 py-6 rounded-3xl font-black text-xl transition-all shadow-2xl shadow-[#0F765E]/30 flex items-center gap-4 disabled:opacity-70"
           >
             {submitting ? <Loader2 className="animate-spin" /> : (
               <>
                 Submit Examination
                 <ChevronRight size={24} />
               </>
             )}
           </button>
        </div>

      </div>
    </div>
  );
}
