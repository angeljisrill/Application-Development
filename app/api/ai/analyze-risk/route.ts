import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "ADMIN") {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const apiKey = process.env.GROQ_API_KEY;
    const keyMissing = !apiKey || apiKey === "gsk_your_key_here";

    // Fetch recent security logs and alerts regardless
    const logs = await prisma.securityLog.findMany({
      take: 20,
      orderBy: { timestamp: "desc" },
      include: { user: true },
    });

    const alerts = await prisma.alert.findMany({
      where: { resolved: false },
      take: 10,
      orderBy: { createdAt: "desc" },
    });

    // If no Groq key, return a stat-based summary without AI
    if (keyMissing) {
      const highAlerts = alerts.filter((a) => a.severity === "HIGH").length;
      const failedLogins = logs.filter((l) => l.action.includes("FAILURE")).length;
      const safetyScore = Math.max(0, 100 - highAlerts * 15 - failedLogins * 5);

      return NextResponse.json({
        summary: `System overview: ${logs.length} recent security events detected, ${alerts.length} unresolved alert(s) (${highAlerts} high severity). ${failedLogins} failed login attempt(s) in recent activity. AI-powered analysis is unavailable — add a GROQ_API_KEY to your .env file to enable it.`,
        safetyScore,
        aiDisabled: true,
      });
    }

    // Build prompt for Groq
    const logSummary = logs
      .map(
        (l) =>
          `[${l.timestamp.toISOString()}] ${l.user?.name || "Guest"} (${l.ipAddress}): ${l.action} - ${l.details || "No details"}`
      )
      .join("\n");

    const alertSummary = alerts
      .map((a) => `[${a.severity}] ${a.type}: ${a.message}`)
      .join("\n");

    const prompt = `
      You are an AI Security Analyst for an E-Learning platform.
      Analyze the following recent security logs and active alerts.

      RECENT LOGS:
      ${logSummary || "No recent logs."}

      ACTIVE ALERTS:
      ${alertSummary || "No active alerts."}

      Provide a concise (3-4 sentences) summary of the current security state,
      highlight any immediate risks, and give a general safety score (0-100).
      Format the output as JSON with keys: "summary" and "safetyScore".
    `;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a professional security auditor. Always respond with valid JSON only." },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 512,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || response.statusText);
    }

    const data = await response.json();
    const aiText = data.choices[0].message.content;
    const jsonMatch = aiText.match(/\{[\s\S]*\}/);
    const result = jsonMatch
      ? JSON.parse(jsonMatch[0])
      : { summary: aiText, safetyScore: 50 };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("AI Risk Analysis Error:", error);
    // Return a graceful fallback instead of a 500 error
    return NextResponse.json({
      summary: `AI analysis encountered an issue: ${error.message}. The system continues to operate normally. Check server logs for details.`,
      safetyScore: 50,
      error: error.message,
    });
  }
}
