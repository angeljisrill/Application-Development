"use client";

import { Bell, Mail, Box, Coins, Award } from "lucide-react";
import { useSession } from "next-auth/react";

export function TopNav() {
  const { data: session } = useSession();

  return (
    <div className="flex h-20 items-center justify-between bg-[#0d644f] px-8 text-white rounded-tr-3xl">
      <div className="flex items-center gap-6">
        <button className="rounded-full bg-[#3FA1ED] px-6 py-2.5 text-sm font-bold shadow-md hover:bg-[#348DD4] transition-colors text-white">
          Get Subscription
        </button>
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-blue-200">Current Plan</span>
          <span className="text-sm font-bold">Standard Advance</span>
        </div>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-4">
          <button className="text-blue-200 hover:text-white transition-colors">
            <Bell size={18} />
          </button>
          <button className="text-blue-200 hover:text-white transition-colors">
            <Mail size={18} />
          </button>
          <button className="text-blue-200 hover:text-white transition-colors">
            <Box size={18} />
          </button>
        </div>

        <div className="flex items-center gap-4 bg-black/20 rounded-full px-4 py-1.5">
          <div className="flex items-center gap-1.5">
            <Coins size={16} className="text-green-400" />
            <span className="text-sm font-bold">90</span>
          </div>
          <div className="w-px h-4 bg-white/20"></div>
          <div className="flex items-center gap-1.5">
            <Award size={16} className="text-yellow-400" />
            <span className="text-sm font-bold">5 PTS</span>
          </div>
        </div>

        <div className="flex items-center gap-3 pl-4 border-l border-white/20">
          <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-white/20">
            <img src="https://i.pravatar.cc/150?u=brad" alt="Profile" className="h-full w-full object-cover" />
          </div>
          <span className="text-sm font-bold">Hi, {session?.user?.name?.split(' ')[0] || 'User'}</span>
        </div>
      </div>
    </div>
  );
}
