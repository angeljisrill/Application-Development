import { Sidebar } from "@/components/Sidebar";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white md:bg-gradient-to-br md:from-[#0F765E] md:to-[#1AB77E] md:p-4">
      <div className="flex w-full overflow-hidden md:rounded-[2.5rem] md:shadow-2xl bg-white md:border-4 border-[#0F765E]/20 relative">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden bg-[#F8F9FA]">
          <main className="flex-1 overflow-y-auto scrollbar-hide">
            <div className="h-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
