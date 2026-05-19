"use client";

import { Play } from "lucide-react";
import Link from "next/link";

interface BannerCardProps {
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref?: string;
}

export function BannerCard({ title, subtitle, ctaText, ctaHref }: BannerCardProps) {
  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#0F765E] to-[#1AB77E] p-10 text-white mb-10 shadow-xl shadow-[#0F765E]/10">
      <div className="relative z-10 max-w-lg">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 mb-4">{subtitle}</p>
        <h2 className="text-4xl font-bold leading-tight mb-8">
          {title}
        </h2>
        {ctaHref ? (
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-3 bg-[#191970] text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-[#111155] transition-all group active:scale-95"
          >
            {ctaText}
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-900 transition-transform group-hover:scale-110">
              <Play size={12} fill="currentColor" />
            </div>
          </Link>
        ) : (
          <button className="flex items-center gap-3 bg-[#191970] text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-[#111155] transition-all group active:scale-95">
            {ctaText}
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-900 transition-transform group-hover:scale-110">
              <Play size={12} fill="currentColor" />
            </div>
          </button>
        )}
      </div>

      {/* Abstract Shapes */}
      <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-32 h-32 rounded-full border-[20px] border-white" />
        <div className="absolute bottom-1/4 right-1/2 w-16 h-16 rounded-full bg-white" />
        <div className="absolute top-1/2 right-10 w-24 h-24 border-2 border-white rotate-45" />
      </div>
    </div>
  );
}
