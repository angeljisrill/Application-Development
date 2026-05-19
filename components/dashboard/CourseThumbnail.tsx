import { BookOpen } from "lucide-react";

const gradients = [
  "bg-gradient-to-br from-emerald-400 to-teal-600",
  "bg-gradient-to-br from-purple-500 to-indigo-600",
  "bg-gradient-to-br from-orange-400 to-rose-500",
  "bg-gradient-to-br from-blue-400 to-cyan-600",
  "bg-gradient-to-br from-pink-400 to-fuchsia-600",
  "bg-gradient-to-br from-amber-400 to-orange-600",
  "bg-gradient-to-br from-yellow-400 to-orange-500",
];

export function CourseThumbnail({ 
  url, 
  title, 
  className = "" 
}: { 
  url?: string | null; 
  title: string; 
  className?: string; 
}) {
  if (url) {
    return <img src={url} alt={title} className={`w-full h-full object-cover ${className}`} />;
  }

  const charCode = title.charCodeAt(0) || 0;
  const gradientIndex = (charCode + title.length) % gradients.length;
  const bgClass = gradients[gradientIndex];

  return (
    <div className={`w-full h-full overflow-hidden flex items-center justify-center relative ${bgClass} ${className}`}>
      {/* Decorative large faint text in the background */}
      <span className="text-white/10 text-7xl font-black absolute inset-0 flex items-center justify-center scale-[1.5] transform -rotate-12 select-none pointer-events-none">
        {title.substring(0, 2).toUpperCase()}
      </span>
      
      {/* Center Icon */}
      <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center relative z-10 shadow-xl border border-white/20">
        <BookOpen size={32} className="text-white drop-shadow-sm" />
      </div>
    </div>
  );
}
