import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ShieldAlert, CheckCircle2, Activity, Filter, Clock } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { AlertsChart } from "@/components/dashboard/AlertsChart";

export default async function AdminAlertsPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const alerts = await prisma.alert.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: true }
  });

  return (
    <div className="animate-in p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
      <DashboardHeader />
      
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">Security Alerts</h1>
          <p className="text-slate-500 font-medium">Monitor AI-generated security and integrity alerts.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
            <Filter size={16} /> Filter Status
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-1 bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-50">
          <h2 className="text-xl font-black text-slate-900 mb-6">Alerts by Severity</h2>
          <AlertsChart alerts={alerts} />
        </div>

        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-black text-slate-900">Recent Activity</h2>
            <button className="text-sm font-bold text-[#0F765E] hover:underline">View All</button>
          </div>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
          {alerts.map((alert) => (
            <div key={alert.id} className={`flex items-start gap-5 p-6 rounded-2xl border transition-all ${alert.resolved ? 'bg-slate-50/50 border-slate-100' : 'bg-white border-slate-200 shadow-sm hover:shadow-md'}`}>
              <div className={`mt-1 h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${
                alert.resolved ? 'bg-slate-100 text-slate-400' : 
                alert.severity === 'HIGH' ? 'bg-rose-100 text-rose-500' : 
                alert.severity === 'MEDIUM' ? 'bg-amber-100 text-amber-500' : 
                'bg-blue-100 text-blue-500'
              }`}>
                {alert.resolved ? <CheckCircle2 size={24} /> : alert.severity === 'HIGH' ? <ShieldAlert size={24} /> : <Activity size={24} />}
              </div>
              
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                  <h3 className={`text-lg font-black ${alert.resolved ? 'text-slate-500' : 'text-slate-900'}`}>
                    {alert.type.replace(/_/g, ' ')}
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase ${
                      alert.resolved ? 'bg-slate-100 text-slate-500' :
                      alert.severity === 'HIGH' ? 'bg-rose-50 text-rose-600' : 
                      alert.severity === 'MEDIUM' ? 'bg-amber-50 text-amber-600' : 
                      'bg-blue-50 text-blue-600'
                    }`}>
                      {alert.severity} SEVERITY
                    </span>
                    {!alert.resolved && (
                      <span className="text-[10px] font-black px-3 py-1 rounded-full bg-slate-100 text-slate-600 uppercase">
                        Unresolved
                      </span>
                    )}
                  </div>
                </div>
                
                <p className={`text-sm mb-4 ${alert.resolved ? 'text-slate-400' : 'text-slate-600'}`}>
                  {alert.message}
                </p>
                
                <div className="flex items-center gap-6 text-xs font-medium text-slate-400">
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded-md bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                      {alert.user?.name?.[0] || 'S'}
                    </div>
                    {alert.user?.name || 'System Level Event'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock size={14} />
                    {new Date(alert.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>

              {!alert.resolved && (
                <div className="ml-4 shrink-0">
                  <button className="text-xs font-bold text-slate-500 hover:text-emerald-600 px-4 py-2 rounded-xl border border-slate-200 hover:border-emerald-200 hover:bg-emerald-50 transition-all">
                    Mark Resolved
                  </button>
                </div>
              )}
            </div>
          ))}

          {alerts.length === 0 && (
            <div className="py-16 text-center">
              <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <ShieldAlert size={40} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Alerts Found</h3>
              <p className="text-sm text-slate-500">The system is secure and operating normally.</p>
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}
