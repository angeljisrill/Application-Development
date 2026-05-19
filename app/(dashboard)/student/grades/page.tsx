"use client";

import { useEffect, useState } from "react";
import { Award, BookOpen, CheckCircle2, XCircle, Clock, ShieldAlert, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function StudentGradesPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/submissions")
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(setSubmissions)
      .catch(() => toast.error("Failed to load grades"))
      .finally(() => setLoading(false));
  }, []);

  const avg = submissions.length
    ? (submissions.reduce((s, x) => s + x.score, 0) / submissions.length).toFixed(1)
    : null;

  const passed = submissions.filter(s => s.score >= 60).length;

  return (
    <div className="p-8 max-w-5xl mx-auto pb-32">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-slate-900">My Grades</h1>
        <p className="text-slate-500 font-medium mt-1">View your quiz results and performance</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-[2rem] p-7 border border-slate-100 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Avg. Score</p>
          <p className={`text-4xl font-black ${avg && parseFloat(avg) >= 60 ? "text-[#0F765E]" : "text-rose-500"}`}>
            {avg ? `${avg}%` : "—"}
          </p>
        </div>
        <div className="bg-white rounded-[2rem] p-7 border border-slate-100 shadow-sm">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Quizzes Taken</p>
          <p className="text-4xl font-black text-slate-900">{submissions.length}</p>
        </div>
        <div className="bg-[#0F765E] rounded-[2rem] p-7 text-white shadow-lg shadow-[#0F765E]/20">
          <p className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-3">Passed</p>
          <p className="text-4xl font-black">{passed} / {submissions.length}</p>
        </div>
      </div>

      {/* Grades table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="animate-spin text-[#0F765E]" size={36} />
          </div>
        ) : submissions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center px-8">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <Award size={40} className="text-slate-200" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No grades yet</h3>
            <p className="text-slate-400 font-medium mb-6">Take a quiz to see your results here.</p>
            <Link href="/student/explore"
              className="bg-[#0F765E] text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-[#0A5D4A] transition-all">
              Explore Courses
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Course</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Quiz</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Score</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Integrity</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#0F765E]/10 flex items-center justify-center shrink-0">
                          <BookOpen size={16} className="text-[#0F765E]" />
                        </div>
                        <span className="text-sm font-bold text-slate-900 line-clamp-1">
                          {sub.quiz?.course?.title ?? "—"}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-sm font-semibold text-slate-600">{sub.quiz?.title ?? "—"}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`text-2xl font-black ${sub.score >= 60 ? "text-[#0F765E]" : "text-rose-500"}`}>
                        {sub.score.toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      {sub.score >= 60 ? (
                        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 text-[10px] font-black px-3 py-1.5 rounded-full uppercase">
                          <CheckCircle2 size={12} /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-500 text-[10px] font-black px-3 py-1.5 rounded-full uppercase">
                          <XCircle size={12} /> Failed
                        </span>
                      )}
                    </td>
                    <td className="px-8 py-5">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-black px-3 py-1.5 rounded-full uppercase ${
                        sub.riskScore > 0.7 ? "bg-rose-50 text-rose-500" :
                        sub.riskScore > 0 ? "bg-orange-50 text-orange-500" :
                        "bg-emerald-50 text-emerald-600"
                      }`}>
                        <ShieldAlert size={11} />
                        {sub.riskScore > 0.7 ? "Flagged" : sub.riskScore > 0 ? "Caution" : "Clean"}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <Clock size={12} />
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
