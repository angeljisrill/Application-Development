"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { 
  User, 
  Mail, 
  Lock, 
  Camera, 
  ShieldCheck, 
  Bell, 
  Loader2,
  CheckCircle2,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const [loading, setLoading] = useState(false);
  
  // Profile State
  const [name, setName] = useState(session?.user?.name || "");
  const [email, setEmail] = useState(session?.user?.email || "");
  const [image, setImage] = useState(session?.user?.image || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Preferences State
  const [prefs, setPrefs] = useState<Record<string, boolean>>({
    "Email Notifications": true,
    "Push Notifications": false,
    "Desktop Alerts": true,
    "Dark Mode": false
  });

  const onUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, image }),
      });

      if (res.ok) {
        toast.success("Profile updated successfully!");
        await update(); // Update next-auth session
      } else {
        const text = await res.text();
        toast.error(text);
      }
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const onChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (res.ok) {
        toast.success("Password changed successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        const text = await res.text();
        toast.error(text);
      }
    } catch (error) {
      toast.error("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 lg:p-12 max-w-5xl mx-auto space-y-12">
      <div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Account Settings</h1>
        <p className="text-slate-500 font-medium">Manage your profile, security, and preferences</p>
      </div>

      <div className="grid gap-12 lg:grid-cols-[1fr,350px]">
        
        <div className="space-y-12">
          {/* Profile Section */}
          <section className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm space-y-8">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-10 w-10 rounded-xl bg-[#0F765E]/10 text-[#0F765E] flex items-center justify-center">
                <User size={20} />
              </div>
              <h2 className="text-xl font-black text-slate-900">Personal Information</h2>
            </div>

            <form onSubmit={onUpdateProfile} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input 
                      type="text" 
                      className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-5 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#0F765E]/20 transition-all"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input 
                      type="email" 
                      className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-5 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#0F765E]/20 transition-all"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Profile Image URL</label>
                <div className="relative">
                  <Camera className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="text" 
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-5 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#0F765E]/20 transition-all"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="bg-[#0F765E] hover:bg-[#0A5D4A] text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-[#0F765E]/20 flex items-center gap-2 disabled:opacity-70"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                Save Profile Changes
              </button>
            </form>
          </section>

          {/* Security Section */}
          <section className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm space-y-8">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                <Lock size={20} />
              </div>
              <h2 className="text-xl font-black text-slate-900">Security & Password</h2>
            </div>

            <form onSubmit={onChangePassword} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Current Password</label>
                <input 
                  type="password" 
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#0F765E]/20 transition-all"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                  <input 
                    type="password" 
                    className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#0F765E]/20 transition-all"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Confirm New Password</label>
                  <input 
                    type="password" 
                    className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 text-sm font-bold text-slate-900 focus:ring-2 focus:ring-[#0F765E]/20 transition-all"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="bg-slate-900 hover:bg-black text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg disabled:opacity-70 flex items-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Lock size={18} />}
                Update Password
              </button>
            </form>
          </section>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          <div className="bg-[#191970] rounded-[2.5rem] p-8 text-white shadow-xl shadow-[#191970]/20">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-3">
              <ShieldCheck className="text-[#1AB77E]" size={24} />
              Privacy Center
            </h3>
            <p className="text-xs font-medium text-slate-300 mb-8 leading-relaxed">
              Your data is encrypted and protected by our AI security monitoring system. You can request a full data export or account deletion at any time.
            </p>
            <div className="space-y-3">
               <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                  <span className="text-xs font-bold">2FA Status</span>
                  <span className="text-[10px] font-black uppercase text-rose-400">Disabled</span>
               </div>
               <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                  <span className="text-xs font-bold">Data Sharing</span>
                  <span className="text-[10px] font-black uppercase text-[#1AB77E]">Off</span>
               </div>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-3">
              <Bell className="text-orange-500" size={24} />
              Preferences
            </h3>
            <div className="space-y-4">
               {Object.keys(prefs).map((pref) => (
                 <div key={pref} className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-600">{pref}</span>
                    <button 
                      type="button"
                      onClick={() => setPrefs(p => ({ ...p, [pref]: !p[pref] }))}
                      className={`w-10 h-5 rounded-full relative transition-colors ${prefs[pref] ? 'bg-[#0F765E]' : 'bg-slate-200'}`}
                    >
                       <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all duration-300 ${prefs[pref] ? 'left-6' : 'left-1'}`} />
                    </button>
                 </div>
               ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
