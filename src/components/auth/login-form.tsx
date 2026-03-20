"use client";

import { motion } from "framer-motion";
import { LoaderCircle, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

import { BrandMark } from "@/components/layout/brand-mark";
import { ModeToggle } from "@/components/layout/mode-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const router = useRouter();
  const [userCode, setUserCode] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ userCode })
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload.error?.message ?? "No fue posible iniciar el acceso.");
        return;
      }

      router.push(`/dashboard/${payload.data.employee.userCode}`);
    });
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-6 py-10 text-foreground">
      <div className="pointer-events-none absolute inset-0 bg-radial-brand" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/10 to-transparent" />
      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] max-w-7xl flex-col gap-10">
        <header className="flex items-center justify-between">
          <BrandMark />
          <ModeToggle />
        </header>

        <section className="flex flex-1 items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="w-full max-w-3xl"
          >
            <Card className="border-white/10 bg-card/75 shadow-glow">
              <CardHeader className="space-y-3 pb-4">
                <CardTitle className="text-3xl">Ingreso por código</CardTitle>
                <CardDescription>
                  Escribe tu código de empleado para acceder al panel de control de jornada.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-5" onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <label htmlFor="userCode" className="text-sm font-medium">
                      Código de usuario
                    </label>
                    <Input
                      id="userCode"
                      name="userCode"
                      autoComplete="off"
                      placeholder="IND001"
                      className="h-14 text-base uppercase"
                      value={userCode}
                      onChange={(event) => setUserCode(event.target.value.toUpperCase())}
                    />
                  </div>
                  {error ? (
                    <p className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                      {error}
                    </p>
                  ) : null}
                  <Button type="submit" size="lg" className="h-14 w-full text-base" disabled={isPending}>
                    {isPending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5" />}
                    Ingresar
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
