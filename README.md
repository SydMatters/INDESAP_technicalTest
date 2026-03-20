# Indesap Worklog

Aplicación full-stack para control de jornada laboral construida con Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Prisma ORM y PostgreSQL. Permite a un trabajador ingresar con un código único, iniciar su jornada, terminarla con confirmación y restaurar el estado activo al regresar.

## 1. Descripción del proyecto

La aplicación resuelve un flujo simple y robusto de control de jornada:

- Ingreso por código único.
- Validación de existencia del empleado.
- Inicio de jornada con persistencia real en base de datos.
- Finalización de jornada con cálculo oficial del tiempo trabajado en backend.
- Recuperación de sesión activa tras recarga o cierre del navegador.
- Historial reciente de jornadas.

## 2. Stack tecnológico y versiones

- Next.js 15
- React 19
- TypeScript 5
- Tailwind CSS 3
- shadcn/ui style components
- Prisma ORM 6
- PostgreSQL 16
- next-themes
- Framer Motion
- Zod
- Docker / Docker Compose

## 3. Arquitectura general

- `src/app`: App Router, pantallas y route handlers.
- `src/components`: componentes reutilizables de layout, dashboard, auth y UI.
- `src/lib`: validaciones, helpers, cliente Prisma y lógica de negocio.
- `src/hooks`: hook de cronómetro.
- `src/types`: tipos compartidos del dominio.
- `prisma`: schema, migraciones y seed.
- `supabase`: políticas RLS listas para aplicar.

La base de datos queda protegida detrás del backend de Next.js. El frontend consume únicamente route handlers internos.

## 4. Decisiones técnicas

- El cronómetro visual se deriva de `startTime`, no de `localStorage` ni `sessionStorage`.
- El backend calcula `totalSeconds` al cerrar la jornada para que el tiempo oficial no dependa del cliente.
- Se define una restricción de unicidad parcial en SQL para impedir más de una sesión `ACTIVE` por empleado.
- La app usa RLS en `employees` y `work_sessions`, negando acceso indiscriminado a `anon` y `authenticated`.
- Se separó la lógica de dominio en `src/lib/work-sessions.ts` para evitar route handlers con lógica duplicada.

## 5. Requisitos previos

- Node.js 20+
- npm 10+
- PostgreSQL 16+ o una base remota compatible con Supabase
- Docker y Docker Compose si deseas correrlo en contenedores

## 6. Variables de entorno

Copia `.env.example` a `.env` y ajusta valores:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/indesap_worklog?schema=public"
DIRECT_URL="postgresql://postgres:postgres@localhost:5432/indesap_worklog?schema=public"
NEXT_PUBLIC_APP_NAME="Indesap Worklog"
TZ="America/Bogota"
```

## 7. Cómo correr localmente sin Docker

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Aplicación disponible en [http://localhost:3000](http://localhost:3000).

## 8. Cómo correr con Docker

```bash
docker compose up --build
```

Esto levanta:

- App Next.js en `localhost:3000`
- PostgreSQL local en `localhost:5432`

El contenedor de la app ejecuta migraciones y seed al iniciar.

Recuerda ajustar las variables de ambiente del docker compose

## 9. Cómo ejecutar migraciones

En desarrollo:

```bash
npm run prisma:migrate
```

En despliegue o CI:

```bash
npm run prisma:deploy
```

## 10. Cómo correr el seed

```bash
npm run db:seed
```

Empleados iniciales:

- `IND001`
- `IND002`
- `IND003`

## 11. Escenarios de error manejados

- Código inválido o con formato incorrecto.
- Código inexistente.
- Intento de iniciar una jornada cuando ya existe una activa.
- Intento de finalizar jornada sin una sesión activa.
- Recarga o cierre del navegador durante una jornada activa.

## Endpoints disponibles

- `POST /api/login`
- `GET /api/work-sessions/active?userCode=IND001`
- `POST /api/work-sessions/start`
- `POST /api/work-sessions/end`
- `GET /api/work-sessions/history?userCode=IND001`

## Estructura entregada

- `prisma/schema.prisma`
- `prisma/migrations`
- `prisma/seed.ts`
- `supabase/policies.sql`
- `src/app`
- `src/components`
- `src/lib`
- `src/hooks`
- `src/types`
- `Dockerfile`
- `docker-compose.yml`
- `.env.example`
