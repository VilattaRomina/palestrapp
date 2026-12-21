# AGENTS.md

PWA para la comunidad de una palestra de boulder. Dos roles: profe (admin) y alumno (solo lectura sobre lo suyo). Stack: Vite + React + TypeScript, Supabase (Postgres, Auth, Storage), Tailwind + shadcn/ui.

## Antes de escribir código

Leé `SPEC.md` y `DESIGN.md` completos. SPEC.md es la fuente de verdad del producto y DESIGN.md la de la dirección visual; las pantallas de referencia están en `design/`. Si lo que te piden contradice el spec, frená y avisá en vez de decidir por tu cuenta. Si el spec no cubre algo, preguntá antes de inventar. No implementes funcionalidades fuera del alcance de lo que se pidió en la tarea actual.

## Reglas que no se rompen

1. Ningún componente ni hook llama a Supabase directamente. Todo acceso a datos pasa por `apps/web/src/services/`. Los servicios exponen funciones tipadas y son lo único que conoce el cliente de Supabase.
2. TypeScript estricto. Sin `any`, sin `@ts-ignore`.
3. Todo dato que entra (formularios, respuestas externas) se valida con Zod.
4. Los colores, tipografías, espaciados y radios salen de los tokens de Tailwind definidos en el tema. Nada de colores hexadecimales sueltos ni estilos ad hoc en componentes.
5. RLS es obligatorio en cada tabla nueva y se considera definitivo, no un parche. Toda migración que cree una tabla incluye sus políticas.
6. "Al día" y "clases restantes" se calculan a partir de pagos y asistencias. No se guardan como columnas ni contadores.
7. Los grados se comparan con `compareGrados` (escala francesa). Nunca se ordenan como strings.
8. Las coordenadas de los marcadores se guardan normalizadas (0 a 1) respecto de la imagen, nunca en píxeles.

## Convenciones

Nombres de dominio en español (`alumno`, `rutina`, `muro`, `boulder`), nombres técnicos en inglés. Componentes chicos, lógica en hooks, datos en servicios. Mobile-first. Tests sobre la lógica pura (grados, clases restantes, estado de pago).

## Forma de trabajar

Una funcionalidad por vez, en el orden del plan por fases del spec. Antes de implementar algo no trivial, explicá brevemente el enfoque y esperá confirmación. Entregá archivos completos, no fragmentos. Explicá el porqué de las decisiones de arquitectura, no solo el qué. Si cambia el modelo de datos o una decisión del producto, proponé la actualización de `SPEC.md` en el mismo cambio.

## Comandos

Requiere Node >= 22.13 y pnpm 11.

- `pnpm install`: instala el workspace.
- `pnpm dev`: levanta `apps/web`.
- `pnpm dev:api`: levanta `apps/api` con Wrangler. Requiere `apps/api/.dev.vars` con `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CORS_ORIGIN` (lista de orígenes separada por comas, acepta patrones `https://*.dominio`) y `FRONTEND_URL`.
- `pnpm deploy:prod` (o `pnpm --filter @pale/api run deploy`, el `run` hace falta: en pnpm 11 `deploy` es un subcomando propio y sin `run` falla con `ERR_PNPM_INVALID_DEPLOY_TARGET`): aplica primero con `supabase db push --project-ref gjehxavfupjibxyfqxop --yes` las migraciones pendientes en producción (`biceps-mental-prd`) y recién después despliega el Worker; si fallan las migraciones, no despliega. Requiere la CLI de Supabase autenticada (`supabase login` o `SUPABASE_ACCESS_TOKEN`) y Wrangler autenticado. Para migrar sin desplegar: `node scripts/deploy-prod.mjs --migrations-only`. La service role key se configura como secreto (`wrangler secret put SUPABASE_SERVICE_ROLE_KEY`), nunca en el repo ni en el frontend. El frontend se despliega solo: Cloudflare Pages está linkeado al repo y buildea al hacer push a `main`. Orden de deploy: commit, `pnpm deploy:prod` y recién después push a `main`, para que Pages no publique un frontend que pida datos que la API o la base todavía no tienen.
- `pnpm build`: typecheck de web y api + build de producción con PWA.
- `pnpm preview`: sirve el build.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`: verificaciones del workspace.
