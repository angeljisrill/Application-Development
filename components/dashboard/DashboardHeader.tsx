"use client";

import { Search, SlidersHorizontal, Check } from "lucide-react";
import { useState } from "react";

export function DashboardHeader() {
  const [showFilters, setShowFilters] = useState(false);

  return (
    <div className="flex items-center gap-4 md:gap-6 mb-8 relative z-40">
      <div className="relative flex-1">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
          <Search size={20} />
        </div>
        <input 
          type="text" 
          placeholder="Search your course here..." 
          className="w-full h-14 bg-white rounded-2xl pl-12 pr-4 text-sm font-medium border-none shadow-sm focus:ring-2 focus:ring-[#0F765E]/20 transition-all outline-none"
        />
      </div>
      
      <div className="relative">
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className={`h-14 w-14 shrink-0 flex items-center justify-center rounded-2xl shadow-sm transition-colors ${showFilters ? 'bg-[#0F765E] text-white' : 'bg-white hover:bg-slate-50 text-slate-400'}`}
        >
          <SlidersHorizontal size={20} />
        </button>

        {showFilters && (
          <div className="absolute right-0 top-16 w-64 bg-white rounded-3xl shadow-2xl border border-slate-100 p-5 animate-in fade-in slide-in-from-top-2 origin-top-right">
            <h3 className="text-sm font-black text-slate-900 mb-4 tracking-tight">Quick Filters</h3>
            <div className="space-y-3">
              {["Recent Activity", "High Priority", "Pending Action", "Archived"].map((filter) => (
                <label key={filter} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors group">
                  <div className="w-5 h-5 rounded border-2 border-slate-200 group-hover:border-[#0F765E] flex items-center justify-center transition-colors">
                     <Check size={12} className="text-transparent group-active:text-[#0F765E]" />
                  </div>
                  <span className="text-sm font-bold text-slate-600">{filter}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
