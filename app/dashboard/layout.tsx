import { auth } from "@clerk/nextjs/server";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { getOrCreateCurrentUser } from "@/services/users";

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  await auth.protect();
  await getOrCreateCurrentUser();

  return (
    <div className="min-h-screen">
      <DashboardHeader />
      {children}
    </div>
  );
}
