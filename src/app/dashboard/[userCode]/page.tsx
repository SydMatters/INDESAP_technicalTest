import { notFound } from "next/navigation";

import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { getWorkSessionHistory, loginWithCode } from "@/lib/work-sessions";

type DashboardPageProps = {
  params: Promise<{
    userCode: string;
  }>;
};

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { userCode } = await params;

  try {
    const [{ employee, activeSession }, { sessions }] = await Promise.all([
      loginWithCode(userCode.toUpperCase()),
      getWorkSessionHistory(userCode.toUpperCase())
    ]);

    return <DashboardClient employee={employee} activeSession={activeSession} history={sessions} />;
  } catch {
    notFound();
  }
}
