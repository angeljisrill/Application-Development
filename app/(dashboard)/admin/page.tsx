import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { 
  Users, 
  ShieldAlert, 
  Activity,
  Server,
  MoreVertical,
  Globe,
  Settings
} from "lucide-react";
import Link from "next/link";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { BannerCard } from "@/components/dashboard/BannerCard";
import { AISecurityInsights } from "@/components/dashboard/AISecurityInsights";


export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/login");
  }

  const userCount = await prisma.user.count();
  const courseCount = await prisma.course.count();
  const alertCount = await prisma.alert.count({ where: { resolved: false } });

  // Fetch real alerts
  const alerts = await prisma.alert.findMany({
    where: { resolved: false },
    take: 4,
    orderBy: { createdAt: "desc" },
    include: { user: true }
  });

  // Fetch real security logs
  const logs = await prisma.securityLog.findMany({
    take: 6,
    orderBy: { timestamp: "desc" },
    include: { user: true }
  });

  // Fetch recent users
  const recentUsers = await prisma.user.findMany({
    take: 5,
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="animate-in p-4 md:p-8 lg:p-10 max-w-7xl mx-auto">
      <DashboardHeader />
      
      <BannerCard 
        title="Monitor System Integrity and AI Security Logs"
        subtitle="ADMINISTRATOR HUB"
        ctaText="View Logs"
        ctaHref="/admin/logs"
      />

      <div className="mb-12">
        <AISecurityInsights />
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-12">
        <div className="bg-white rounded-3xl p-5 flex items-center justify-between shadow-sm border border-slate-50">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-[#0F765E]/10 text-[#0F765E] flex items-center justify-center">
              <Users size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Total Users</p>
              <p className="text-sm font-black text-slate-900">{userCount}</p>
            </div>
          </div>
          <button className="text-slate-300 hover:text-slate-500">
            <MoreVertical size={20} />
          </button>
        </div>

        <div className="bg-white rounded-3xl p-5 flex items-center justify-between shadow-sm border border-slate-50">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
              <ShieldAlert size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Active Alerts</p>
              <p className="text-sm font-black text-slate-900">{alertCount}</p>
            </div>
          </div>
          <button className="text-slate-300 hover:text-slate-500">
            <MoreVertical size={20} />
          </button>
        </div>

        <div className="bg-white rounded-3xl p-5 flex items-center justify-between shadow-sm border border-slate-50">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center">
              <Server size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">System Health</p>
              <p className="text-sm font-black text-slate-900">Optimal</p>
            </div>
          </div>
          <button className="text-slate-300 hover:text-slate-500">
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-50">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black text-slate-900">Security Anomalies</h2>
            <Link href="/admin/alerts" className="text-[#0F765E] text-xs font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-4">
            {alerts.length === 0 ? (
              <p className="text-sm text-zinc-400 py-10 text-center">No active security alerts.</p>
            ) : (
              alerts.map((alert, i) => (
                <div key={alert.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${alert.severity === 'HIGH' ? 'bg-rose-100 text-rose-500' : 'bg-amber-100 text-amber-500'}`}>
                      <Activity size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{alert.type.replace(/_/g, ' ')}</p>
                      <p className="text-[10px] font-medium text-slate-400">
                        {alert.user?.name || 'System'} • {new Date(alert.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-black px-2 py-1 rounded bg-white ${alert.severity === 'HIGH' ? 'text-rose-500' : 'text-amber-500'}`}>
                    {alert.severity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-50">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black text-slate-900">System Logs</h2>
            <Link href="/admin/logs" className="text-[#0F765E] text-xs font-bold hover:underline">Full Audit</Link>
          </div>
          <div className="space-y-4">
            {logs.length === 0 ? (
              <p className="text-sm text-zinc-400 py-10 text-center">No system logs available.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex items-center gap-4 p-3 border-b border-slate-50 last:border-0">
                  <div className={`h-2 w-2 rounded-full ${log.action.includes('FAILURE') ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-slate-600">
                      <span className="font-bold text-slate-900">{log.user?.name || 'Guest'}</span> {log.action.toLowerCase().replace(/_/g, ' ')}
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase font-bold mt-1">
                      {new Date(log.timestamp).toLocaleTimeString()} • IP: {log.ipAddress || 'Unknown'}
                    </p>
                  </div>
                  <Globe size={14} className="text-slate-300" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-50">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl font-black text-slate-900">Recent User Registrations</h2>
          <button className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-600">
            <Settings size={20} />
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="text-left border-b border-slate-50">
              <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">User Details</th>
              <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</th>
              <th className="pb-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Status</th>
              <th className="pb-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {recentUsers.map((user) => (
              <tr key={user.id} className="group hover:bg-slate-50/50 transition-colors">
                <td className="py-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-400 uppercase">
                      {user.name?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{user.name || 'No Name'}</p>
                      <p className="text-[10px] font-medium text-slate-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="py-6">
                  <span className="px-3 py-1 rounded-lg bg-slate-100 text-[10px] font-bold text-slate-600 uppercase">{user.role}</span>
                </td>
                <td className="py-6 text-emerald-500 text-[10px] font-bold uppercase">Active</td>
                <td className="py-6 text-right">
                  <button className="text-slate-300 hover:text-slate-900 transition-colors">
                    <MoreVertical size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
