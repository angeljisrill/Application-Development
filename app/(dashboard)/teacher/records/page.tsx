"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  Award, 
  ShieldAlert, 
  Search, 
  Loader2,
  Calendar,
  ChevronRight,
  TrendingUp
} from "lucide-react";
import { toast } from "sonner";

export default function TeacherRecordsPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const res = await fetch("/api/submissions/teacher");
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data);
      } else {
        toast.error("Failed to fetch records");
      }
    } catch (error) {
      toast.error("Failed to fetch records");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10 pb-32">
      <div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Student Performance</h1>
        <p className="text-slate-500 font-medium">Review quiz submissions and monitor academic integrity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Avg. Score</p>
           <p className="text-4xl font-black text-[#0F765E]">84.2%</p>
           <div className="mt-4 flex items-center gap-2 text-emerald-500 font-bold text-xs">
              <TrendingUp size={14} />
              <span>+12% from last month</span>
           </div>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Integrity Flags</p>
           <p className="text-4xl font-black text-orange-500">2 Flags</p>
           <div className="mt-4 flex items-center gap-2 text-slate-400 font-bold text-xs">
              <ShieldAlert size={14} />
              <span>Tab switching detected</span>
           </div>
        </div>
        <div className="bg-[#191970] p-8 rounded-[2.5rem] text-white shadow-xl shadow-[#191970]/20">
           <p className="text-xs font-bold text-white/50 uppercase tracking-widest mb-4">Total Submissions</p>
           <p className="text-4xl font-black">{submissions.length}</p>
           <p className="text-xs font-bold text-white/30 mt-4 uppercase">Across all courses</p>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Student</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Course / Quiz</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Score</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Risk Score</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                   <td colSpan={5} className="px-8 py-20 text-center">
                      <Loader2 className="animate-spin mx-auto text-[#0F765E]" size={32} />
                   </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                   <td colSpan={5} className="px-8 py-20 text-center text-slate-400 font-bold">
                      No records found.
                   </td>
                </tr>
              ) : submissions.map((sub) => (
                <tr key={sub.id} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-400 uppercase text-xs">
                        {sub.user?.name?.[0] || sub.user?.email[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{sub.user?.name || "N/A"}</p>
                        <p className="text-[10px] font-bold text-slate-400">{sub.user?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                     <div>
                        <p className="font-bold text-slate-700 text-sm">{sub.quiz.course.title}</p>
                        <p className="text-xs font-medium text-slate-400">{sub.quiz.title}</p>
                     </div>
                  </td>
                  <td className="px-8 py-6">
                     <span className={`text-sm font-black ${sub.score >= 60 ? 'text-[#0F765E]' : 'text-rose-500'}`}>
                        {sub.score.toFixed(1)}%
                     </span>
                  </td>
                  <td className="px-8 py-6">
                     <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                        sub.riskScore > 0.7 ? 'bg-rose-50 text-rose-600' : 
                        sub.riskScore > 0 ? 'bg-orange-50 text-orange-600' : 
                        'bg-emerald-50 text-emerald-600'
                     }`}>
                        <ShieldAlert size={12} />
                        {sub.riskScore > 0.7 ? 'HIGH RISK' : sub.riskScore > 0 ? 'SUSPICIOUS' : 'SECURE'}
                     </div>
                  </td>
                  <td className="px-8 py-6 text-xs font-bold text-slate-400">
                     {new Date(sub.submittedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
