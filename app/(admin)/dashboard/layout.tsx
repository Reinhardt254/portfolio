import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Toaster } from "react-hot-toast";
import { headers } from "next/headers";
import DashboardSidebar from "@/components/dashboard/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect("/sign-in");
  }

  const adminEmail = "reinhardtlagat@gmail.com";

  if (session.user.email !== adminEmail) {
    redirect("/");
  }

  return (
    <div
      data-dashboard-shell
      className="fixed inset-0 z-[60] flex flex-col lg:flex-row bg-background text-foreground"
    >
      <DashboardSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Toaster position="top-right" />
          <div className="mx-auto w-full max-w-6xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
