import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { NextAuthProvider } from "@/components/providers";

import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ELMS | AI-Powered Learning Management System",
  description: "Secure, AI-monitored E-Learning platform for students, teachers, and admins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className={`${inter.className} min-h-full flex flex-col bg-background text-foreground`}>
        <NextAuthProvider>
          {children}
        </NextAuthProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
