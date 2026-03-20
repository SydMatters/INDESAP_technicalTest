import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-6 text-foreground">
      <div className="max-w-lg space-y-5 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary">404</p>
        <h1 className="text-4xl font-black tracking-tight">No encontramos ese código de usuario</h1>
        <p className="text-muted-foreground">
          Verifica el código o vuelve al ingreso principal para iniciar con un usuario válido.
        </p>
        <Button asChild size="lg">
          <Link href="/">Volver al login</Link>
        </Button>
      </div>
    </main>
  );
}
