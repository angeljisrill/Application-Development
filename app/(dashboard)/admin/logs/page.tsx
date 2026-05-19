import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Globe, ShieldAlert, Clock, Filter, Search } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";

export default async function SecurityLogsPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const logs = await prisma.securityLog.findMany({
    orderBy: { timestamp: "desc" },
    include: { user: true },
    take: 50
  });

  return (
    <div className="animate-in p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
      <DashboardHeader />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Security Activity</h1>
          <p className="text-slate-500 font-medium mt-1">Audit trail of all system-wide security events.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-100 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">
            <Filter size={16} /> Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-primary/20 transition-all">
            Export Logs
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left border-b border-slate-50">
                <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Event Type</th>
                <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">User</th>
                <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Details</th>
                <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Risk Score</th>
                <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">IP Address</th>
                <th className="pb-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {logs.map((log) => (
                <tr key={log.id} className="group hover:bg-slate-50/50 transition-colors">
                  <td className="py-6">
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${log.action.includes('FAILURE') ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
                        <ShieldAlert size={16} />
                      </div>
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-tighter">{log.action.replace(/_/g, ' ')}</span>
                    </div>
                  </td>
                  <td className="py-6">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400">
                        {log.user?.name?.[0] || 'G'}
                      </div>
                      <span className="text-xs font-bold text-slate-900">{log.user?.name || 'Guest'}</span>
                    </div>
                  </td>
                  <td className="py-6">
                    <p className="text-xs text-slate-500 max-w-[200px] truncate">{log.details || '-'}</p>
                  </td>
                  <td className="py-6">
                    <div className="flex items-center gap-2">
                      <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${log.riskScore > 0.7 ? 'bg-rose-500' : log.riskScore > 0.3 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${(log.riskScore || 0) * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-black text-slate-400">{Math.round((log.riskScore || 0) * 100)}%</span>
                    </div>
                  </td>
                  <td className="py-6">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Globe size={14} />
                      <span className="text-xs font-medium">{log.ipAddress || '0.0.0.0'}</span>
                    </div>
                  </td>
                  <td className="py-6 text-right">
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1.5 text-slate-900 text-xs font-bold">
                        <Clock size={12} />
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">{new Date(log.timestamp).toLocaleDateString()}</span>
                    </div>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <p className="text-slate-400 font-medium">No security logs found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
