# Adaptación en Colombia · Documentación de cambios

Sistema para registrar y medir la **Encuesta de adaptación** (one to one) de los colaboradores de Perú asignados a proyectos en Colombia. Se construyó con la misma arquitectura del dashboard de onboarding (React + Vite + Supabase), en un proyecto y una carpeta nuevos. El proyecto de onboarding no se modificó.

- **Fecha de construcción:** 1 de diciembre de 2026
- **Carpeta del código:** `ADAPTACION COLOMBIA\colombia-react`
- **Base de datos:** proyecto Supabase `adaptacion colombia gfp` (región sa-east-1)
- **Origen de las preguntas:** `Guia_one_to_one_adaptacion_Colombia.docx`

---

## 1. Qué hace el sistema

| Función | Descripción |
|---|---|
| Colaboradores | Registro con nombre, empresa, proyecto en Colombia, cargo y fecha de llegada. Muestra el tiempo que lleva en Colombia, calculado hasta hoy. |
| Encuesta de adaptación | Un one to one por colaborador: fecha, quién lo realizó, 5 preguntas con puntaje del 1 al 5 y 4 preguntas abiertas. |
| Observaciones de Capital Humano | Comentarios, acciones acordadas y alertas. Son de uso interno y no las ve el Visualizador. |
| Nivel de adaptación | Se calcula solo con el promedio de las 5 preguntas de puntaje. |
| Dashboard | Nivel de adaptación, promedio general, tema más repetido, resultado por pregunta contra la meta de 4.0 y frases de las respuestas abiertas. Filtros por Empresa y Proyecto. |
| Informe PDF | Informe individual de cada colaborador con encuesta, desde su ficha. |
| Respaldo | Descarga de todos los datos en JSON (Admin y Editor). |
| Acceso | Inicio de sesión con tres roles. Solo el Admin crea usuarios. |

### Niveles de adaptación

| Promedio | Nivel |
|---|---|
| 4.5 o más | Muy buena adaptación |
| 4.0 a 4.4 | Buena adaptación |
| 3.0 a 3.9 | Adaptación en proceso |
| 2.0 a 2.9 | Riesgo medio |
| Menos de 2.0 | Riesgo alto |

### Las 9 preguntas

**Puntaje del 1 al 5** (1 = Muy mal, 2 = Mal, 3 = Regular, 4 = Bien, 5 = Muy bien)

| # | Pregunta | Indicador |
|---|---|---|
| 1 | ¿Cómo te has sentido desde que llegaste a Colombia? | Bienestar general |
| 2 | ¿Cómo te has sentido al adaptarte a la forma de trabajar en el proyecto? | Adaptación al trabajo |
| 3 | ¿Cómo te has sentido con el equipo con el que trabajas allá? | Integración con el equipo |
| 4 | ¿Cómo te has sentido con el acompañamiento de tu jefatura? | Apoyo de la jefatura |
| 5 | ¿Cómo te has sentido viviendo en Colombia durante este tiempo? | Adaptación personal |

**Abiertas**

| # | Pregunta | Indicador |
|---|---|---|
| 6 | ¿Qué es lo que más te ha gustado de tu experiencia en Colombia? | Aspectos positivos |
| 7 | ¿Qué ha sido lo más difícil para ti desde que llegaste, dentro o fuera del trabajo? | Principal dificultad |
| 8 | Si se diera la posibilidad de quedarte más tiempo en Colombia, ¿te gustaría continuar? ¿Qué influiría en tu decisión? | Intención de continuar |
| 9 | ¿Qué apoyo te gustaría recibir de Capital Humano o de tu jefatura durante tu estancia? | Necesidades de apoyo |

Las respuestas abiertas se dividen en frases. Cada frase se clasifica por **tema** y por **tono** (lo positivo, sugerencia, por mejorar). La clasificación es automática por palabras clave y un Admin o Editor puede corregirla desde el dashboard.

---

## 2. Base de datos (Supabase)

### Proyecto
- **Nombre:** `adaptacion colombia gfp`
- **URL:** `https://lpghpbkznppnhzykxexf.supabase.co`
- **Costo:** USD 0 (plan gratuito)

### Migraciones (`supabase/migrations/`)
| Archivo | Contenido |
|---|---|
| `…100001` a `…100007` | Acceso: usuarios, roles, funciones de permisos, políticas RLS, disparador de usuario nuevo y políticas CRUD estándar. Reutilizadas del onboarding, sin cambios. |
| `20261201100008_esquema_adaptacion_colombia.sql` | Esquema del negocio, las 9 preguntas, las empresas iniciales y las funciones de guardado. |

### Tablas del negocio
`empresas`, `proyectos`, `entrevistadores`, `temas`, `preguntas`, `colaboradores`, `encuestas`, `respuestas_escala`, `respuestas_abiertas`, `verbatims`, y la vista `resumen_encuestas`.

### Funciones
- `guardar_colaborador(p jsonb)`: crea o edita un colaborador y su empresa y proyecto.
- `guardar_encuesta(p jsonb)`: guarda la encuesta completa (puntajes, respuestas y frases) en una sola operación. Genera un código como `JPG-S1` con las iniciales del colaborador.
- Las dos comprueban que el rol permita escribir antes de tocar datos.

### Seguridad
- **RLS** activado en todas las tablas.
- **Leer:** Admin, Editor y Visualizador activos.
- **Crear y editar:** Admin y Editor.
- **Eliminar:** solo Admin.
- Se cerró la ejecución pública de la función `guard_last_admin`, que marcó el linter de seguridad.
- La función `admin-users` (crear usuarios, activar o desactivar, restablecer contraseña) está desplegada. Exige un Admin autenticado.

### Verificación realizada
- Prueba de guardado en una transacción que se revirtió: colaborador, dos seguimientos, 10 puntajes, 4 respuestas, 2 frases, promedio y nivel correctos.
- Revisión de la base con los datos reales: encuestas completas con 5 puntajes, 4 respuestas y sus frases.

---

## 3. Diferencias con el sistema de onboarding

| Onboarding | Adaptación en Colombia |
|---|---|
| Encuestas a 15, 30, 60 y 90 días | Un solo one to one por colaborador |
| Preguntas distintas por etapa | 9 preguntas fijas |
| Fecha de ingreso | Fecha de llegada a Colombia |
| Área | Proyecto en Colombia |
| Filtros Empresa y Área | Filtros Empresa y Proyecto |
| Fecha objetivo y alertas por vencimiento | Sin fechas objetivo |
| Avisos por Telegram | No incluido |
| Gráfico de promedio por etapa | Quitado (el interés es el nivel de adaptación) |

**Detalle técnico:** la base conserva la columna `seguimiento` y la app siempre guarda el valor 1. Las columnas `responsable_seguimiento` y `fecha_proximo_seguimiento` siguen en la tabla `encuestas`, pero ya no se piden ni se usan.

---

## 4. Cambios de interfaz

### Formulario de la encuesta
- Título **Encuesta de adaptación**.
- Parte superior solo con **Fecha de la entrevista** y **Realizado por**. El tiempo en Colombia se calcula solo con la fecha de llegada y se guarda para el informe.
- Las preguntas muestran solo su texto, sin la línea del indicador.
- Escala "😞 Muy mal → 😄 Muy bien" en una línea aparte, con espacios.
- Burbuja flotante azul al pasar el cursor por cada carita: Muy mal, Mal, Regular, Bien, Muy bien. También funciona con el teclado.
- Se quitaron los campos "Responsable del seguimiento" y "Próximo seguimiento".

### Dashboard
- Encabezado con el logo de Capital Humano, los filtros y un banner azul con el título y las formas de color de la bandera.
- Orden: Nivel de adaptación, Promedio general y Tema más repetido, Resultado por pregunta, y Lo que dicen los colaboradores.
- Se quitó la tarjeta "Promedio por proyecto".

### Colaboradores
- Ficha con nombre, cargo, proyecto, empresa, fecha de llegada y **tiempo en Colombia** hasta hoy.
- Estado en la esquina superior derecha (Pendiente o One to one realizado).
- Botones **Descargar informe**, **Editar datos** y **Eliminar** en la esquina inferior derecha. Eliminar pide confirmación y solo aparece para el Admin.
- Se probó un botón "Descargar informe general" y se quitó a pedido. La función sigue en el código sin usarse.

### Informe PDF
- Encabezado "Adaptación en Colombia" con franja tricolor.
- Logo de la empresa más grande y nítido.
- Fondo amarillo suave en los encabezados de sección y barrita amarilla en los títulos.
- Incluye fecha, tiempo en Colombia, puntajes con nivel, respuestas abiertas y observaciones de Capital Humano.

### Colores de la bandera de Colombia
| Elemento | Color |
|---|---|
| Fondo del menú lateral y del banner | Azul `#003893` |
| Botón Empresa | Amarillo `#FCD116` |
| Botón Proyecto | Azul `#003893` |
| Quitar filtros | Rojo `#CE1126` |
| Botones principales | Azul `#003893` relleno |
| Botones secundarios | Borde y texto azul |
| Tarjeta "Tema más repetido" | Azul `#003893` |
| Botón "Registrar colaborador" del menú | Amarillo |
| Franja tricolor | Bajo el logo del login y del menú, y bajo los títulos de las pantallas internas |

### Login
- Fondo con un paisaje de Colombia.
- Tarjeta semitransparente (74 % de blanco, con desenfoque).
- Botón y enlaces en azul.

---

## 5. Roles y permisos

| Rol | Ve | Puede |
|---|---|---|
| **Admin** | Todo | Crear y editar, eliminar, gestionar usuarios y roles |
| **Editor** | Dashboard, Colaboradores y Mi perfil | Crear y editar |
| **Visualizador** | Solo el Dashboard | Consultar |

El Visualizador no ve las observaciones de Capital Humano ni los botones de edición. Si escribe a mano la dirección de otra sección, ve "No tienes permiso".

> **Limitación conocida:** estas restricciones se aplican en la pantalla. La base permite leer las fichas y encuestas a cualquier rol con permiso de lectura. Un Visualizador con conocimientos técnicos podría pedirlas a la API. Si esos datos son sensibles, se puede blindar para que el Visualizador reciba solo cifras agregadas.

---

## 6. Datos de prueba en la base

| Colaborador | Promedio | Nivel | Observación |
|---|---|---|---|
| Diego Alonso Rivas Salazar | 4.0 | Buena adaptación | Encuesta real, hecha desde la app |
| Carlos Prueba Ejemplo | 3.0 | Adaptación en proceso | **De prueba. Eliminar antes de usar.** |
| Luis Prueba Riesgo | 1.4 | Riesgo alto | **De prueba. Eliminar antes de usar.** |

---

## 7. Cómo ejecutarlo en el computador

Requiere Node.js 20.19 o superior.

```bash
npm install
npm run dev
```

Las claves se leen de `.env.local` (no se sube a Git). El modelo está en `.env.example`:

```
VITE_SUPABASE_URL=https://lpghpbkznppnhzykxexf.supabase.co
VITE_SUPABASE_ANON_KEY=<clave pública anon del proyecto>
```

Nunca se debe poner aquí la clave `service_role`.

---

## 8. Publicación (pendiente)

El repositorio local ya tiene 2 commits:
1. `7122dcb`: la app completa.
2. `1173557`: el login con fondo de paisaje y tarjeta semitransparente.

### Pasos
1. **GitHub:** crear un repositorio privado vacío, por ejemplo `adaptacion-colombia`, y subirlo:
   ```bash
   git remote add origin https://github.com/<usuario>/adaptacion-colombia.git
   git push -u origin main
   ```
2. **Vercel:** importar el repositorio y escribir `adaptacion-colombia` en Project Name. Antes de pulsar Deploy, agregar las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. **Supabase, Authentication → URL Configuration:** poner el link final de Vercel en Site URL.
4. **Supabase, Authentication → Sign In / Providers:** desactivar **Allow new users to sign up**, antes de compartir el link.
5. Eliminar a Carlos y a Luis, los casos de prueba.

### Cuenta inicial
La cuenta `acarrasco@grupofriopacking.pe` se creó en Supabase y tiene el rol **Admin**.

---

## 9. Pendientes y mejoras posibles

- Publicar en GitHub y Vercel (sección 8).
- Probar el sistema con un usuario Editor y uno Visualizador.
- Revisar un informe PDF impreso con datos reales.
- Blindar los datos individuales para el Visualizador, si hace falta.
- Quitar de la base las columnas que ya no se usan, si se desea.
- Avisos por Telegram, si se necesitan.
- Unificar la palabra "One to one" o "Encuesta" en toda la interfaz. Hoy el formulario y el informe dicen "Encuesta de adaptación", y la ficha dice "One to one".
