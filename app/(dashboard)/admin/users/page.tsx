"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  Mail, 
  Trash2, 
  ShieldCheck, 
  GraduationCap, 
  UserCircle,
  Search,
  MoreVertical,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user? This action is permanent.")) return;

    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: id }),
      });
      if (res.ok) {
        toast.success("User deleted");
        fetchUsers();
      } else {
        const text = await res.text();
        toast.error(text);
      }
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10 pb-32">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">User Management</h1>
          <p className="text-slate-500 font-medium">Control platform access and review user activity</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or email..."
            className="w-full bg-white border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0F765E]/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">User</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Role</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Platform Activity</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest">Joined Date</th>
                <th className="px-8 py-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                   <td colSpan={5} className="px-8 py-20 text-center">
                      <Loader2 className="animate-spin mx-auto text-[#0F765E]" size={32} />
                   </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                   <td colSpan={5} className="px-8 py-20 text-center text-slate-400 font-bold">
                      No users found.
                   </td>
                </tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-slate-400 uppercase">
                        {user.name?.[0] || user.email[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{user.name || "N/A"}</p>
                        <p className="text-xs font-medium text-slate-400 flex items-center gap-1.5"><Mail size={12} /> {user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                      user.role === 'ADMIN' ? 'bg-orange-50 text-orange-600' : 
                      user.role === 'TEACHER' ? 'bg-emerald-50 text-[#0F765E]' : 
                      'bg-blue-50 text-blue-600'
                    }`}>
                      {user.role === 'ADMIN' ? <ShieldCheck size={14} /> : 
                       user.role === 'TEACHER' ? <UserCircle size={14} /> : 
                       <GraduationCap size={14} />}
                      {user.role}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                     <div className="text-xs font-bold text-slate-500">
                        {user.role === 'TEACHER' ? (
                          <span>{user._count.courses} Courses created</span>
                        ) : (
                          <span>{user._count.enrollments} Enrollments</span>
                        )}
                     </div>
                  </td>
                  <td className="px-8 py-6 text-sm font-medium text-slate-500">
                     {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button className="p-2 text-slate-400 hover:text-slate-600">
                          <MoreVertical size={18} />
                       </button>
                       <button 
                         onClick={() => deleteUser(user.id)}
                         className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 size={18} />
                       </button>
                    </div>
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
