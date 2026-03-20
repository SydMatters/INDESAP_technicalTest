"use client";

import { motion } from "framer-motion";
import { AlertCircle, History, LoaderCircle, LogOut, Play, Square } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { ModeToggle } from "@/components/layout/mode-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { useWorkTimer } from "@/hooks/use-work-timer";
import { formatDuration } from "@/lib/utils";
import type { EmployeeSummary, WorkSessionSummary } from "@/types/work-session";

type DashboardClientProps = {
  employee: EmployeeSummary;
  activeSession: WorkSessionSummary | null;
  history: WorkSessionSummary[];
};

export function DashboardClient({
  employee,
  activeSession: initialActiveSession,
  history: initialHistory
}: DashboardClientProps) {
  const router = useRouter();
  const [activeSession, setActiveSession] = useState<WorkSessionSummary | null>(initialActiveSession);
  const [history, setHistory] = useState<WorkSessionSummary[]>(initialHistory);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { formatted } = useWorkTimer(activeSession?.startTime ?? null);

  const summaryLabel = useMemo(() => {
    if (activeSession) {
      return "Jornada activa";
    }

    if (history[0]?.totalSeconds) {
      return `Última jornada ${formatDuration(history[0].totalSeconds)}`;
    }

    return "Sin jornada activa";
  }, [activeSession, history]);

  const refreshHistory = async () => {
    const response = await fetch(
      `/api/work-sessions/history?userCode=${encodeURIComponent(employee.userCode)}`
    );
    const payload = await response.json();

    if (response.ok) {
      setHistory(payload.data.sessions);
    }
  };

  const handleStart = () => {
    setError("");
    setSuccessMessage("");

    startTransition(async () => {
      const response = await fetch("/api/work-sessions/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ userCode: employee.userCode })
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error?.message ?? "No fue posible iniciar la jornada.");
        return;
      }

      setActiveSession(payload.data.session);
      setSuccessMessage("La jornada se inició correctamente.");
      await refreshHistory();
    });
  };

  const handleEnd = () => {
    setError("");
    setSuccessMessage("");

    startTransition(async () => {
      const response = await fetch("/api/work-sessions/end", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ userCode: employee.userCode })
      });

      const payload = await response.json();
      setConfirmOpen(false);

      if (!response.ok) {
        setError(payload.error?.message ?? "No fue posible finalizar la jornada.");
        return;
      }

      setActiveSession(null);
      setSuccessMessage("La jornada se cerró correctamente.");
      await refreshHistory();
      router.refresh();
    });
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-4 py-6 text-foreground sm:px-6 sm:py-8">
      <div className="pointer-events-none absolute inset-0 bg-radial-brand" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 sm:gap-8">
        <header className="flex w-full flex-col gap-4 rounded-[2rem] border border-border/60 bg-card/70 p-4 backdrop-blur-xl sm:p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 text-center md:text-left">
              <p className="text-xs uppercase tracking-[0.35em] text-primary">Dashboard</p>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Control de jornada</h1>
            </div>
            <div className="flex w-full flex-wrap items-center justify-center gap-3 md:w-auto md:justify-end">
              <Badge className="shrink-0">{activeSession ? "Activo" : "Disponible"}</Badge>
              <div className="shrink-0 rounded-full border border-border/60 bg-background/50 px-4 py-2 text-sm font-semibold">
                {employee.userCode}
              </div>
              <div className="shrink-0">
                <ModeToggle />
              </div>
              <Button asChild variant="outline" size="sm" className="h-11 shrink rounded-full px-4 sm:px-5">
                <Link href="/">
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span className="truncate">Salir</span>
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <section className="grid w-full gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <Card className="h-full border-white/10 bg-card/80 shadow-glow">
              <CardHeader className="items-center text-center">
                <Badge variant="secondary">{summaryLabel}</Badge>
                <CardTitle className="mt-5 text-4xl font-black tracking-tight sm:text-7xl">
                  {formatted}
                </CardTitle>
                <p className="max-w-md text-sm leading-6 text-muted-foreground">
                  El cronómetro se calcula desde la hora de entrada registrada en base de datos y se restaura automáticamente al volver a ingresar.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Button
                    type="button"
                    size="lg"
                    className="h-14 text-base"
                    onClick={handleStart}
                    disabled={Boolean(activeSession) || isPending}
                  >
                    {isPending && !confirmOpen ? (
                      <LoaderCircle className="h-5 w-5 animate-spin" />
                    ) : (
                      <Play className="h-5 w-5" />
                    )}
                    Iniciar jornada
                  </Button>
                  <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    className="h-14 text-base"
                    onClick={() => setConfirmOpen(true)}
                    disabled={!activeSession || isPending}
                  >
                    <Square className="h-5 w-5" />
                    Terminar jornada
                  </Button>
                </div>
                {(error || successMessage) && (
                  <div
                    className={`rounded-3xl border px-4 py-3 text-sm ${
                      error
                        ? "border-red-500/20 bg-red-500/10 text-red-500"
                        : "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {error || successMessage}
                  </div>
                )}
                <div className="grid gap-4 rounded-[1.75rem] border border-border/60 bg-background/40 p-5 text-center sm:grid-cols-3 sm:text-left">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Estado</p>
                    <p className="mt-2 text-lg font-semibold">{activeSession ? "En curso" : "Sin sesión"}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Entrada oficial</p>
                    <p className="mt-2 text-lg font-semibold">
                      {activeSession
                        ? new Intl.DateTimeFormat("es-CO", {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit"
                          }).format(new Date(activeSession.startTime))
                        : "--:--:--"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Empleado</p>
                    <p className="mt-2 text-lg font-semibold">{employee.name ?? "Sin nombre registrado"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05, ease: "easeOut" }}
            className="space-y-6"
          >
            <Card className="border-border/60 bg-card/70">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <History className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">Historial reciente</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {history.length ? (
                  history.map((session) => (
                    <div
                      key={session.id}
                      className="rounded-3xl border border-border/60 bg-background/50 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold">
                          {new Intl.DateTimeFormat("es-CO", {
                            dateStyle: "medium"
                          }).format(new Date(session.workDate))}
                        </span>
                        <Badge variant={session.status === "COMPLETED" ? "secondary" : "default"}>
                          {session.status}
                        </Badge>
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">
                        Inicio:{" "}
                        {new Intl.DateTimeFormat("es-CO", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit"
                        }).format(new Date(session.startTime))}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Total: {session.totalSeconds ? formatDuration(session.totalSeconds) : "En curso"}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-3xl border border-dashed border-border/60 bg-background/40 p-5 text-sm text-muted-foreground">
                    Aún no hay jornadas registradas para este usuario.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/70">
              <CardContent className="flex items-start gap-3 p-5">
                <AlertCircle className="mt-0.5 h-5 w-5 text-primary" />
                <p className="text-sm leading-6 text-muted-foreground">
                  Si cierras o recargas el navegador durante una jornada activa, la aplicación recupera el estado desde la base de datos y vuelve a iniciar el cronómetro correctamente.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </section>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar fin de jornada</DialogTitle>
            <DialogDescription>
              Esta acción registrará la hora de salida y calculará el tiempo total trabajado en backend.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button type="button" variant="destructive" onClick={handleEnd} disabled={isPending}>
              {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Square className="h-4 w-4" />}
              Confirmar y terminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
