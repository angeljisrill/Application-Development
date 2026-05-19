"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export function useAIMonitoring(examId?: string) {
  const { data: session } = useSession();
  const [tabSwitches, setTabSwitches] = useState(0);
  const [lastActivity, setLastActivity] = useState(Date.now());

  useEffect(() => {
    if (!examId || !session) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => prev + 1);
        
        // Log the suspicious activity to the server
        fetch("/api/security/log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "TAB_SWITCH",
            details: `User switched tabs during exam ${examId}`,
            riskScore: 0.6, // Heuristic: Tab switching is moderately suspicious
          }),
        });
      }
    };

    const handleMouseMove = () => {
      setLastActivity(Date.now());
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("mousemove", handleMouseMove);

    // Inactivity detection
    const interval = setInterval(() => {
      const inactiveTime = (Date.now() - lastActivity) / 1000;
      if (inactiveTime > 60) { // 60 seconds of inactivity
        fetch("/api/security/log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "INACTIVITY",
            details: `User was inactive for ${Math.round(inactiveTime)}s during exam ${examId}`,
            riskScore: 0.3,
          }),
        });
      }
    }, 30000); // Check every 30s

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("mousemove", handleMouseMove);
      clearInterval(interval);
    };
  }, [examId, session, lastActivity]);

  return { tabSwitches };
}
