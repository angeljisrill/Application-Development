"use client";

import { useState, useEffect } from "react";
import { Brain, ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";

export function AISecurityInsights() {
  const [data, setData] = useState<{ summary: string; safetyScore: number; aiDisabled?: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/analyze-risk");
      if (!res.ok) throw new Error("Server error — please try again later.");
      const result = await res.json();
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="bg-[#0F765E] text-white rounded-[2.5rem] p-8 shadow-lg shadow-[#0F765E]/20 relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 p-8 opacity-10">
        <Brain size={120} />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Brain size={20} className="text-white" />
          </div>
          <div>
            <h2 className="text-lg font-black tracking-tight">AI Security Insights</h2>
            <p className="text-xs font-medium text-emerald-100/60 uppercase">
              {data?.aiDisabled ? "Stats-Based Analysis" : "Powered by Groq Llama 3"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="animate-spin mb-4" size={32} />
            <p className="text-sm font-medium animate-pulse text-emerald-100">Analyzing security patterns...</p>
          </div>
        ) : error ? (
          <div className="bg-rose-500/20 rounded-2xl p-6 border border-rose-500/30">
            <p className="text-sm font-bold text-rose-100 mb-4">Analysis Failed</p>
            <p className="text-xs text-rose-200/70 mb-6">{error}</p>
            <button 
              onClick={fetchInsights}
              className="px-4 py-2 bg-white text-rose-500 rounded-xl text-xs font-black uppercase tracking-wider hover:bg-rose-50 transition-colors"
            >
              Retry Analysis
            </button>
          </div>
        ) : data ? (
          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-emerald-100/60 uppercase">System Safety Score</span>
                  <span className="text-2xl font-black">{data.safetyScore}%</span>
                </div>
                <div className="h-3 w-full bg-black/20 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${data.safetyScore > 70 ? 'bg-emerald-400' : data.safetyScore > 40 ? 'bg-amber-400' : 'bg-rose-400'}`}
                    style={{ width: `${data.safetyScore}%` }}
                  />
                </div>
              </div>
              <div className="h-16 w-16 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10">
                {data.safetyScore > 70 ? <ShieldCheck size={32} /> : <ShieldAlert size={32} />}
              </div>
            </div>

            <div className="bg-black/10 rounded-2xl p-5 border border-white/5">
              <p className="text-sm leading-relaxed text-emerald-50">
                {data.summary}
              </p>
            </div>

            <button 
              onClick={fetchInsights}
              className="text-[10px] font-black uppercase tracking-widest text-emerald-200 hover:text-white transition-colors flex items-center gap-2"
            >
              Refresh Analysis
            </button>
          </div>
        ) : (
           <button 
             onClick={fetchInsights}
             className="w-full py-4 bg-white/10 hover:bg-white/20 rounded-2xl border border-white/10 text-sm font-bold transition-all"
           >
             Start AI Risk Assessment
           </button>
        )}
      </div>
    </div>
  );
}
