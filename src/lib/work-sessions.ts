import { Prisma, WorkSessionStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { toWorkDate } from "@/lib/utils";
import type { EmployeeSummary, LoginPayload, WorkSessionSummary } from "@/types/work-session";

function serializeEmployee(employee: {
  id: string;
  userCode: string;
  name: string | null;
  createdAt: Date;
}): EmployeeSummary {
  return {
    ...employee,
    createdAt: employee.createdAt.toISOString()
  };
}

function serializeSession(session: {
  id: string;
  employeeId: string;
  workDate: Date;
  startTime: Date;
  endTime: Date | null;
  totalSeconds: number | null;
  status: WorkSessionStatus;
  createdAt: Date;
  updatedAt: Date;
}): WorkSessionSummary {
  return {
    ...session,
    workDate: session.workDate.toISOString(),
    startTime: session.startTime.toISOString(),
    endTime: session.endTime?.toISOString() ?? null,
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString()
  };
}

export class AppError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = "APP_ERROR") {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

export async function getEmployeeByCode(userCode: string) {
  return prisma.employee.findUnique({
    where: { userCode }
  });
}

export async function getActiveSessionByUserCode(userCode: string) {
  const employee = await getEmployeeByCode(userCode);

  if (!employee) {
    throw new AppError("El código ingresado no existe.", 404, "INVALID_CODE");
  }

  const activeSession = await prisma.workSession.findFirst({
    where: {
      employeeId: employee.id,
      status: WorkSessionStatus.ACTIVE
    },
    orderBy: {
      startTime: "desc"
    }
  });

  return {
    employee: serializeEmployee(employee),
    activeSession: activeSession ? serializeSession(activeSession) : null
  };
}

export async function loginWithCode(userCode: string): Promise<LoginPayload> {
  return getActiveSessionByUserCode(userCode);
}

export async function startWorkSession(userCode: string) {
  const employee = await getEmployeeByCode(userCode);

  if (!employee) {
    throw new AppError("El código ingresado no existe.", 404, "INVALID_CODE");
  }

  try {
    const session = await prisma.$transaction(async (tx) => {
      const activeSession = await tx.workSession.findFirst({
        where: {
          employeeId: employee.id,
          status: WorkSessionStatus.ACTIVE
        }
      });

      if (activeSession) {
        throw new AppError(
          "Ya existe una jornada activa para este usuario.",
          409,
          "ACTIVE_SESSION_EXISTS"
        );
      }

      const now = new Date();

      return tx.workSession.create({
        data: {
          employeeId: employee.id,
          workDate: new Date(`${toWorkDate(now)}T00:00:00.000Z`),
          startTime: now,
          status: WorkSessionStatus.ACTIVE
        }
      });
    });

    return {
      employee: serializeEmployee(employee),
      session: serializeSession(session)
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(
        "Ya existe una jornada activa para este usuario.",
        409,
        "ACTIVE_SESSION_EXISTS"
      );
    }

    throw error;
  }
}

export async function endWorkSession(userCode: string) {
  const employee = await getEmployeeByCode(userCode);

  if (!employee) {
    throw new AppError("El código ingresado no existe.", 404, "INVALID_CODE");
  }

  const session = await prisma.$transaction(async (tx) => {
    const activeSession = await tx.workSession.findFirst({
      where: {
        employeeId: employee.id,
        status: WorkSessionStatus.ACTIVE
      },
      orderBy: {
        startTime: "desc"
      }
    });

    if (!activeSession) {
      throw new AppError(
        "No hay una jornada activa para finalizar.",
        409,
        "NO_ACTIVE_SESSION"
      );
    }

    const endTime = new Date();
    const totalSeconds = Math.max(
      0,
      Math.floor((endTime.getTime() - activeSession.startTime.getTime()) / 1000)
    );

    return tx.workSession.update({
      where: { id: activeSession.id },
      data: {
        endTime,
        totalSeconds,
        status: WorkSessionStatus.COMPLETED
      }
    });
  });

  return {
    employee: serializeEmployee(employee),
    session: serializeSession(session)
  };
}

export async function getWorkSessionHistory(userCode: string) {
  const employee = await getEmployeeByCode(userCode);

  if (!employee) {
    throw new AppError("El código ingresado no existe.", 404, "INVALID_CODE");
  }

  const sessions = await prisma.workSession.findMany({
    where: {
      employeeId: employee.id
    },
    orderBy: {
      startTime: "desc"
    },
    take: 10
  });

  return {
    employee: serializeEmployee(employee),
    sessions: sessions.map(serializeSession)
  };
}
