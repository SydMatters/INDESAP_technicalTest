import { WorkSessionStatus } from "@prisma/client";

export type EmployeeSummary = {
  id: string;
  userCode: string;
  name: string | null;
  createdAt: string;
};

export type WorkSessionSummary = {
  id: string;
  employeeId: string;
  workDate: string;
  startTime: string;
  endTime: string | null;
  totalSeconds: number | null;
  status: WorkSessionStatus;
  createdAt: string;
  updatedAt: string;
};

export type LoginPayload = {
  employee: EmployeeSummary;
  activeSession: WorkSessionSummary | null;
};
