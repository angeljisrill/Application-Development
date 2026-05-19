"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  // Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Register State
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regRole, setRegRole] = useState("STUDENT");
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");

    try {
      const res = await signIn("credentials", {
        email: loginEmail,
        password: loginPassword,
        redirect: false,
      });

      if (res?.error) {
        setLoginError("Invalid email or password");
      } else {
        const session = await getSession();
        const role = (session?.user as any)?.role?.toLowerCase();
        
        if (role === 'admin') {
          router.push("/admin");
        } else if (role === 'teacher') {
          router.push("/teacher");
        } else if (role === 'student') {
          router.push("/student");
        } else {
          router.push("/");
        }
      }
    } catch (err) {
      setLoginError("An error occurred. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegLoading(true);
    setRegError("");

    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords do not match");
      setRegLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, email: regEmail, password: regPassword, role: regRole }),
      });

      if (res.ok) {
        // Automatically log them in or ask them to use the other side
        setLoginEmail(regEmail);
        setLoginPassword(regPassword);
        setRegError("Success! You can now log in on the right.");
      } else {
        const text = await res.text();
        setRegError(text || "Registration failed");
      }
    } catch (err) {
      setRegError("An error occurred. Please try again.");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F765E] to-[#1AB77E] flex items-center justify-center p-4 lg:p-8 font-sans">
      <div className="w-full max-w-7xl relative">
        {/* Background decorative arrows can be added here if needed, but we'll stick to CSS simplicity */}
        
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-0 relative">
          
          {/* Divider Line for Desktop */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-1 bg-yellow-400 transform -translate-x-1/2"></div>

          {/* LEFT: REGISTER */}
          <div className="flex-1 lg:pr-16 xl:pr-24">
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#0d644f] flex items-center justify-center text-white font-bold text-xl border-2 border-white/20 shadow-lg shadow-black/10">1.</div>
                <h2 className="text-3xl font-bold text-yellow-400 tracking-tight">Register: <span className="text-white font-normal text-2xl">Enter required details to register for e-learning.</span></h2>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 lg:p-10 shadow-2xl">
              <h3 className="text-slate-600 font-bold mb-6 text-lg">Fill up form to Register for the E-learning Platform</h3>
              
              {regError && (
                <div className={`mb-6 rounded-xl p-4 text-sm font-bold ${regError.includes('Success') ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-rose-50 border border-rose-100 text-rose-600'}`}>
                  {regError}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value)}
                    className="w-full bg-slate-100 text-slate-500 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#1AB77E]/50 appearance-none font-medium"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="TEACHER">Teacher</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Full Names"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-slate-100 text-slate-900 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#1AB77E]/50 font-medium placeholder-slate-400"
                  />
                </div>
                <div>
                  <input
                    type="email"
                    required
                    placeholder="E-mail Address"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-slate-100 text-slate-900 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#1AB77E]/50 font-medium placeholder-slate-400"
                  />
                </div>
                <div>
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-100 text-slate-900 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#1AB77E]/50 font-medium placeholder-slate-400"
                  />
                </div>
                <div>
                  <input
                    type="password"
                    required
                    placeholder="Confirm Password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full bg-slate-100 text-slate-900 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#1AB77E]/50 font-medium placeholder-slate-400"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Campus (Optional)"
                    className="w-full bg-slate-100 text-slate-900 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#1AB77E]/50 font-medium placeholder-slate-400"
                  />
                </div>
                <div className="pt-4 flex justify-center">
                  <button
                    type="submit"
                    disabled={regLoading}
                    className="bg-[#3FA1ED] hover:bg-[#348DD4] text-white px-12 py-3.5 rounded-lg font-bold shadow-md shadow-[#3FA1ED]/30 transition-all disabled:opacity-70 flex items-center justify-center min-w-[160px]"
                  >
                    {regLoading ? <Loader2 className="animate-spin" size={20} /> : "Register"}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* RIGHT: LOGIN */}
          <div className="flex-1 lg:pl-16 xl:pl-24">
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#0d644f] flex items-center justify-center text-white font-bold text-xl border-2 border-white/20 shadow-lg shadow-black/10">2.</div>
                <h2 className="text-3xl font-bold text-yellow-400 tracking-tight">Login: <span className="text-white font-normal text-2xl">Use email and password generated from your registration and login.</span></h2>
              </div>
            </div>

            <div className="bg-[#EBEBEB] rounded-3xl p-8 lg:p-10 shadow-2xl relative">
              {loginError && (
                <div className="mb-6 rounded-xl bg-rose-50 border border-rose-100 p-4 text-sm font-bold text-rose-600">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <input
                    type="email"
                    required
                    placeholder="E-mail Address"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-white text-slate-900 border border-slate-200 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#1AB77E]/50 font-medium placeholder-slate-400"
                  />
                </div>
                <div>
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-white text-slate-900 border border-slate-200 rounded-xl px-5 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#1AB77E]/50 font-medium placeholder-slate-400"
                  />
                </div>
                <div className="flex items-center py-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-[#191970] focus:ring-[#191970]" />
                    <span className="text-sm font-bold text-slate-600">Remember Me</span>
                  </label>
                </div>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="bg-[#191970] hover:bg-[#111155] text-white px-8 py-3.5 rounded-lg font-bold shadow-md transition-all disabled:opacity-70 flex items-center justify-center min-w-[120px]"
                  >
                    {loginLoading ? <Loader2 className="animate-spin" size={20} /> : "Log In"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="bg-[#191970] hover:bg-[#111155] text-white px-8 py-3.5 rounded-lg font-bold shadow-md transition-all"
                  >
                    Register
                  </button>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    className="bg-[#191970] hover:bg-[#111155] text-white px-8 py-3.5 rounded-lg font-bold shadow-md transition-all w-max"
                  >
                    Forgot Password
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
