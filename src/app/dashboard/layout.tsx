import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { EnhancedErrorBoundaryWrapper } from "@/components/shared/enhanced-error-boundary";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const authed = cookieStore.get("authed");

  if (authed?.value !== "true") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <AppSidebar />
      <main className="md:pl-64 md:pt-16 min-h-screen">
        <EnhancedErrorBoundaryWrapper>
          {children}
        </EnhancedErrorBoundaryWrapper>
      </main>
    </div>
  );
}