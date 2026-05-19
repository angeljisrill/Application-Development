import { PrismaAdapter } from "@auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { logSecurityActivity, SecurityAction } from "./security-logger";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: {
            email: {
              equals: credentials.email.trim(),
              mode: "insensitive",
            },
          },
        });

        if (!user || !user.password) {
          // Log failed attempt
          await logSecurityActivity(SecurityAction.LOGIN_FAILURE, {
            details: `Failed login attempt for email: ${credentials.email}`,
            ipAddress: req?.headers ? (req.headers["x-forwarded-for"] as string) : undefined,
          });
          return null;
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isPasswordCorrect) {
          // Log failed attempt
          await logSecurityActivity(SecurityAction.LOGIN_FAILURE, {
            userId: user.id,
            details: "Incorrect password",
            ipAddress: req?.headers ? (req.headers["x-forwarded-for"] as string) : undefined,
          });
          return null;
        }

        // Log successful login
        await logSecurityActivity(SecurityAction.LOGIN_SUCCESS, {
          userId: user.id,
          ipAddress: req?.headers ? (req.headers["x-forwarded-for"] as string) : undefined,
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
};
