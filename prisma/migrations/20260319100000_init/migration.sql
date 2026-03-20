CREATE TYPE "WorkSessionStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED');

CREATE TABLE "employees" (
  "id" TEXT NOT NULL,
  "userCode" TEXT NOT NULL,
  "name" TEXT,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "work_sessions" (
  "id" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "workDate" DATE NOT NULL,
  "startTime" TIMESTAMPTZ(3) NOT NULL,
  "endTime" TIMESTAMPTZ(3),
  "totalSeconds" INTEGER,
  "status" "WorkSessionStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "work_sessions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "work_sessions_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "employees_userCode_key" ON "employees"("userCode");
CREATE INDEX "work_sessions_employeeId_status_idx" ON "work_sessions"("employeeId", "status");
CREATE INDEX "work_sessions_employeeId_workDate_idx" ON "work_sessions"("employeeId", "workDate" DESC);
CREATE UNIQUE INDEX "work_sessions_one_active_session_per_employee"
  ON "work_sessions"("employeeId")
  WHERE "status" = 'ACTIVE';

CREATE OR REPLACE FUNCTION set_work_sessions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_work_sessions_updated_at
BEFORE UPDATE ON "work_sessions"
FOR EACH ROW
EXECUTE FUNCTION set_work_sessions_updated_at();
