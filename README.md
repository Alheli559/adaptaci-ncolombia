# Adaptación en Colombia · Grupo Friopacking

Dashboard y registro de la **Guía de seguimiento de adaptación en Colombia** (one to one con colaboradores de Perú asignados a
proyectos en Colombia), hecho con **React + Vite**, con inicio de sesión y roles (administrador, editor y visualizador) sobre
**Supabase** (proyecto `adaptacion colombia gfp`). Misma arquitectura que el dashboard de onboarding.

## Qué guarda y qué genera

- **Colaborador:** nombre, empresa, proyecto en Colombia, cargo y fecha de llegada.
- **One to one:** uno por colaborador. Guarda fecha, tiempo en Colombia (se calcula desde la fecha de llegada y se puede corregir), quién lo realizó, 5 puntajes del 1 al 5, 4 respuestas abiertas y las observaciones internas de Capital Humano (comentarios, acciones, alertas y alertas).
- **Cálculos automáticos:** promedio del one to one, promedio por proyecto y nivel de adaptación (Muy buena ≥ 4.5 · Buena ≥ 4.0 · En proceso ≥ 3.0 ·
  Riesgo medio ≥ 2.0 · Riesgo alto), resultado por pregunta contra la meta de 4.0, y las respuestas abiertas divididas en frases
  clasificadas por tema y tono (lo positivo, sugerencias, por mejorar), sin nombres.
- **Informes:** PDF del one to one de cada colaborador (botón «Descargar informe»), y respaldo JSON de todos los datos.

## Ejecutarlo en tu equipo

Necesitas Node.js 20.19 o superior.

```bash
npm install
npm run dev
```

Se abre en http://localhost:5173. Las claves de Supabase se leen de `.env.local` (no se sube a Git; hay un modelo en `.env.example`).
La clave `anon` es pública por diseño: lo que cada persona puede ver o editar lo deciden las políticas RLS según su rol.
**Nunca pongas aquí la clave `service_role`.**

## Base de datos y acceso (ya aplicado)

Las migraciones `…100001` a `…100008` de `supabase/migrations/` ya están aplicadas en el proyecto. La función `admin-users`
(solo el Admin crea usuarios) ya está desplegada.

Pasos que faltan, una sola vez:

1. En Supabase → **Authentication → Users → Add user**, crea tu cuenta (marca *Auto confirm*).
2. En **SQL Editor** ejecuta: `select public.bootstrap_admin('tu-correo@grupofriopacking.pe');` para quedar como Admin.
3. **Authentication → Sign In / Providers**: desactiva **Allow new users to sign up** (no hay registro libre).
4. Al publicar en Vercel, define el secreto `ALLOWED_ORIGIN` de la función `admin-users` con tu dominio.

## Publicarlo en Vercel

1. Sube esta carpeta a GitHub (o usa `npx vercel`).
2. **Add New → Project**; detecta Vite solo (`vercel.json` redirige las rutas a `index.html`).
3. Agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en **Environment Variables** y haz **Deploy**.

## Roles

| Rol | Consulta | Crea y edita | Elimina | Usuarios y roles |
|---|---|---|---|---|
| Admin | Sí | Sí | Sí | Sí |
| Editor | Sí | Sí | No | No |
| Visualizador | Sí (solo lectura) | No | No | No |

Los permisos se aplican en la base (RLS), no solo ocultando botones. Quien inicia sesión sin rol ve «Acceso pendiente».

> Limitación conocida (igual que en onboarding): las observaciones de Capital Humano se ocultan en pantalla al Visualizador, pero
> la base las devuelve a cualquier rol que pueda leer `encuestas`.
