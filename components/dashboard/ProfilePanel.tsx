"use client";

import { Bell, Briefcase, Mail, Plus, MoreVertical } from "lucide-react";
import { useSession } from "next-auth/react";

export function ProfilePanel() {
  const { data: session } = useSession();
  
  return (
    <div className="w-80 hidden xl:flex flex-col gap-10 sticky top-0 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900">Your Profile</h3>
        <button className="text-slate-400 hover:text-slate-600 transition-colors">
          <MoreVertical size={20} />
        </button>
      </div>

      <div className="flex flex-col items-center text-center px-4">
        <div className="relative mb-6">
          <div className="h-28 w-28 rounded-full border-4 border-primary/20 p-1">
            <div className="h-full w-full rounded-full bg-slate-200 overflow-hidden">
              {session?.user?.image ? (
                <img src={session.user.image} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-primary/10 text-primary font-bold text-3xl">
                  {session?.user?.name?.[0] || "U"}
                </div>
              )}
            </div>
          </div>
          <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-primary border-4 border-white" />
        </div>
        <h4 className="text-xl font-bold text-slate-900 mb-1">Good Morning, {session?.user?.name?.split(' ')[0] || "User"}</h4>
        <p className="text-xs font-medium text-slate-400 leading-relaxed px-6">
          Continue Your Journey And Achieve Your Target
        </p>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-50 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all">
          <Bell size={18} />
        </button>
        <button className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-50 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all">
          <Briefcase size={18} />
        </button>
        <button className="h-12 w-12 flex items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-50 text-slate-400 hover:text-primary hover:bg-primary/5 transition-all">
          <Mail size={18} />
        </button>
      </div>

      {/* Mini Chart Mockup */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50">
        <div className="flex items-end justify-between gap-1 h-24">
          {[40, 60, 30, 80, 50, 70, 90].map((h, i) => (
            <div 
              key={i} 
              className="flex-1 rounded-t-lg bg-gradient-to-t from-primary/10 to-primary/40 transition-all hover:to-primary" 
              style={{ height: `${h}%` }} 
            />
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-900">Your Mentor</h3>
          <button className="h-6 w-6 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-primary hover:text-white transition-all">
            <Plus size={14} />
          </button>
        </div>
        
        <div className="space-y-4">
          {[
            { name: "Prashant Kumar Singh", role: "Software Developer" },
            { name: "Ravi Kumar", role: "UI Designer" },
          ].map((mentor, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-100" />
                <div>
                  <p className="text-xs font-bold text-slate-900 leading-none mb-1">{mentor.name}</p>
                  <p className="text-[10px] font-medium text-slate-400">{mentor.role}</p>
                </div>
              </div>
              <button className="text-[10px] font-bold text-white bg-primary px-3 py-1.5 rounded-lg hover:shadow-lg hover:shadow-primary/20 transition-all">
                Follow
              </button>
            </div>
          ))}
        </div>
        
        <button className="w-full mt-6 py-3 rounded-2xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary/20 transition-all">
          See All
        </button>
      </div>
    </div>
  );
}
