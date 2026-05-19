import { prisma } from "./prisma";

export enum SecurityAction {
  LOGIN_SUCCESS = "LOGIN_SUCCESS",
  LOGIN_FAILURE = "LOGIN_FAILURE",
  LOGOUT = "LOGOUT",
  TAB_SWITCH = "TAB_SWITCH",
  INACTIVITY = "INACTIVITY",
  UNAUTHORIZED_ACCESS = "UNAUTHORIZED_ACCESS",
  ACCOUNT_CHANGE = "ACCOUNT_CHANGE",
}

interface LogOptions {
  userId?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: string;
  riskScore?: number;
}

export async function logSecurityActivity(
  action: SecurityAction,
  options: LogOptions = {}
) {
  const { userId, ipAddress, userAgent, details, riskScore = 0 } = options;

  try {
    // 1. Create the security log
    const log = await prisma.securityLog.create({
      data: {
        userId,
        action,
        ipAddress,
        userAgent,
        details,
        riskScore,
      },
    });

    // 2. AI-Based Anomaly Detection Logic (Heuristics)
    
    // Pattern A: Multiple failed logins from same IP/User
    if (action === SecurityAction.LOGIN_FAILURE) {
      const recentFailures = await prisma.securityLog.count({
        where: {
          action: SecurityAction.LOGIN_FAILURE,
          OR: [
            { userId: userId },
            { ipAddress: ipAddress }
          ],
          timestamp: {
            gte: new Date(Date.now() - 15 * 60 * 1000), // Last 15 minutes
          },
        },
      });

      if (recentFailures >= 5) {
        await createAlert({
          userId,
          type: "BRUTE_FORCE_ATTEMPT",
          message: `Detected ${recentFailures} failed login attempts for ${userId || ipAddress}.`,
          severity: "HIGH",
        });
      }
    }

    // Pattern B: Excessive tab switching during exam (handled by client, logged here)
    if (action === SecurityAction.TAB_SWITCH && riskScore > 0.5) {
      await createAlert({
        userId,
        type: "EXAM_INTEGRITY_RISK",
        message: `Student ${userId} exhibited high frequency tab switching during an assessment.`,
        severity: "MEDIUM",
      });
    }

    return log;
  } catch (error) {
    console.error("Failed to log security activity:", error);
  }
}

async function createAlert(data: {
  userId?: string;
  type: string;
  message: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
}) {
  return prisma.alert.create({
    data: {
      userId: data.userId,
      type: data.type,
      message: data.message,
      severity: data.severity,
    },
  });
}
