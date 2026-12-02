# VIACOPAGO ✚

Estimador orientativo de copagos médicos con IA.
AI-assisted medical copay estimator.

**🇪🇸 [Español](#-español) · 🇺🇸 [English](#-english)**

- **Demo:** <https://estimador-de-copago-cobertura.vercel.app>
- **Repositorio:** <https://github.com/Alex-20KD/Estimador_de_Copago_Cobertura>

> **Aviso importante / Important notice:** VIACOPAGO es una herramienta orientativa. **No es un diagnóstico médico** y no sustituye la atención de un profesional de la salud. / VIACOPAGO is an orientation tool. **It is not a medical diagnosis** and does not replace professional healthcare.

---

## 🇪🇸 Español

### Descripción

VIACOPAGO es una aplicación full-stack que transforma una descripción en lenguaje natural —por ejemplo, “me torcí el tobillo” o “me falta el aire”— en una **orientación inicial de especialidad** y una **estimación de copago** para distintos planes de seguro.

El usuario describe su caso en el chat; el backend clasifica la necesidad con **Google Gemini**, valida que la especialidad pertenezca a una lista controlada, consulta costos y coberturas en **Supabase PostgreSQL** y aplica un cálculo determinista de copago. El frontend muestra la respuesta y compara los planes **Básico**, **Estándar** y **Premium**.

> **Estado:** el frontend está desplegado en Vercel. El backend requiere sus variables de entorno (`GEMINI_API_KEY`, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`) para que el endpoint de análisis funcione. Si la API alojada responde `502` o `503`, revisa la configuración y los logs del backend usando el `requestId` que devuelve la respuesta.

### ⚠️ Aviso médico

VIACOPAGO **no diagnostica**, **no receta** y **no sustituye** una consulta médica. La especialidad sugerida y el copago son estimaciones orientativas basadas en datos de demostración. Ante una urgencia o emergencia, contacta inmediatamente a los servicios de emergencia locales. Consulta siempre a un profesional de la salud antes de tomar decisiones clínicas.

### Stack real

| Capa | Tecnologías |
|---|---|
| Frontend | **Next.js 14**, **React 18**, **Tailwind CSS** (JavaScript) |
| Backend | **Node.js**, **Express**, **dotenv**, **CORS** |
| IA | **Google Gemini** (`gemini-2.5-flash`) |
| Datos | **Supabase PostgreSQL** (`@supabase/supabase-js`) |
| Esquema de datos | `supabase/schema.sql` con constraints, índices, seeds y RLS |
| Tooling | **npm**, **Nodemon**, **Node Test Runner** |

> **Nota técnica:** `backend/prisma/schema.prisma` es un esquema heredado y **no forma parte del flujo activo** de `/analyze-symptom`. El flujo real consulta Supabase directamente. La dependencia `openai` tampoco se usa en la ruta activa.

### Características

- 🔎 Análisis de síntomas en lenguaje natural con Gemini.
- 🏥 Clasificación en una lista cerrada de especialidades permitidas.
- 💸 Cálculo determinista de copagos para tres planes.
- 📊 Comparación visual de cobertura y costo.
- 🔐 Proxy server-side en Next.js para que las claves no lleguen al navegador.
- 📱 Interfaz responsive con Tailwind CSS.
- 🧪 Pruebas unitarias del cálculo de copagos y de la normalización de especialidades.

### Arquitectura

```text
Navegador
   │
   │  Next.js 14 + React 18 + Tailwind
   ▼
Frontend Next.js (Vercel)
   │
   │  POST /api/analyze-symptom  (proxy server-side)
   ▼
Backend Express (Node.js) — Render o servicio de Vercel
   │
   ├── Google Gemini  → clasificación y respuesta orientativa
   └── Supabase PostgreSQL → centros, costos y coberturas
```

- `frontend/lib/backendProxy.js` reenvía las solicitudes al backend usando `BACKEND_API_URL`.
- Las claves `GEMINI_API_KEY` y `SUPABASE_SERVICE_ROLE_KEY` viven **solo** en `backend/.env`.
- El frontend **no** necesita claves de Gemini ni de Supabase; solo necesita `BACKEND_API_URL`.
- El backend restringe CORS con `ALLOWED_ORIGINS` (con fallback a orígenes locales), aplica rate limiting a `/analyze-symptom` y devuelve un `requestId` en cada respuesta para correlacionar los logs.
- `vercel.json` permite desplegar frontend y backend juntos en Vercel. También puedes usar el modelo recomendado: frontend en Vercel, backend en Render y base de datos en Supabase.

### Inicio rápido

**Requisitos:** Node.js 20 o superior, npm y un proyecto de Supabase.

#### 1. Clonar el repositorio

```bash
git clone https://github.com/Alex-20KD/Estimador_de_Copago_Cobertura.git
cd Estimador_de_Copago_Cobertura
```

#### 2. Configurar Supabase

1. Crea un proyecto en Supabase.
2. Abre **SQL Editor** y ejecuta el contenido de [`supabase/schema.sql`](./supabase/schema.sql).
3. Copia la URL del proyecto y la **service role key** desde **Settings → API**.

#### 3. Configurar y ejecutar el backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `backend/.env`:

```env
PORT=4000
GEMINI_API_KEY=tu_clave_de_gemini
GEMINI_MODEL=gemini-2.5-flash
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_de_supabase
```

```bash
npm run dev
# API: http://localhost:4000
# Health: http://localhost:4000/health
```

Verifica la conexión y los datos:

```bash
npm run db:verify
```

#### 4. Configurar y ejecutar el frontend

```bash
cd ../frontend
npm install
cp .env.example .env
```

Edita `frontend/.env` con **una sola variable**:

```env
BACKEND_API_URL=http://localhost:4000
```

```bash
npm run dev
# Frontend: http://localhost:3000
```

> **Importante:** no pongas `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` ni ninguna otra clave secreta en `frontend/.env` ni en variables `NEXT_PUBLIC_*`. El frontend solo debe conocer `BACKEND_API_URL`.

### Variables de entorno

#### Backend (`backend/.env`)

| Variable | Ejemplo | Obligatoria | Notas |
|---|---|---|---|
| `PORT` | `4000` | No | Puerto de Express |
| `GEMINI_API_KEY` | `tu_clave` | Sí | Solo backend |
| `GEMINI_MODEL` | `gemini-2.5-flash` | No | Modelo de Gemini |
| `GEMINI_TIMEOUT_MS` | `15000` | No | Timeout de las llamadas a Gemini |
| `SUPABASE_URL` | `https://tu-proyecto.supabase.co` | Sí | URL del proyecto |
| `SUPABASE_SERVICE_ROLE_KEY` | `tu_service_role_key` | Sí | **Secreto:** solo backend |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | No | CORS; si se omite usa orígenes locales |
| `RATE_LIMIT_WINDOW_MS` | `60000` | No | Ventana del rate limiting |
| `RATE_LIMIT_MAX_REQUESTS` | `20` | No | Máximo de solicitudes por IP y ventana |

#### Frontend (`frontend/.env`)

| Variable | Ejemplo | Obligatoria | Notas |
|---|---|---|---|
| `BACKEND_API_URL` | `http://localhost:4000` | Sí | URL interna del backend; no es un secreto |

> **Seguridad:** la `service_role` de Supabase omite RLS. Mantenla exclusivamente en el backend y rótala si alguna vez se expone. CORS ya se restringe con `ALLOWED_ORIGINS`, el rate limiting de `/analyze-symptom` está activo y los logs incluyen `requestId`. Si despliegas varias instancias, usa un almacén compartido (por ejemplo Redis) para que el límite sea global.

### Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/health` | Estado del servicio |
| `POST` | `/analyze-symptom` | Flujo activo: clasifica el síntoma, consulta Supabase y calcula copagos |
| `POST` | `/estimate-copay` | Endpoint heredado de demostración con datos mock locales; no lo usa el chat principal |

Ejemplo:

```bash
curl -X POST http://localhost:4000/analyze-symptom \
  -H "Content-Type: application/json" \
  -d '{"symptom":"Me torcí el tobillo"}'
```

El frontend expone rutas proxy equivalentes en `frontend/app/api/`:

- `GET /api/health`
- `POST /api/analyze-symptom`
- `POST /api/estimate-copay`

### Estructura del proyecto

```text
/
├── backend/
│   ├── prisma/              # Esquema heredado (no usado por el flujo activo)
│   ├── src/
│   │   ├── controllers/     # analyzeSymptom, estimateCopay
│   │   ├── db/              # Cliente de Supabase
│   │   ├── routes/          # Rutas de Express
│   │   ├── services/        # Gemini, cálculo de copagos y mock heredado
│   │   ├── app.js           # Configuración de Express
│   │   └── server.js        # Arranque del servidor
│   └── test/                # Pruebas unitarias
├── frontend/
│   ├── app/                 # App Router de Next.js y rutas proxy
│   ├── components/          # ChatBox, InputBar, MessageBubble
│   └── lib/                 # Proxy hacia el backend
├── docs/                    # Arquitectura, aportes y registro de IA
├── supabase/schema.sql      # Esquema, seeds y RLS
└── vercel.json              # Configuración de despliegue
```

### Pruebas

```bash
cd backend
npm test
```

Las pruebas cubren la normalización de especialidades, la lista permitida y el cálculo determinista de copagos para los tres planes.

### Despliegue

#### Opción recomendada

| Componente | Plataforma |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Base de datos | Supabase |

1. Despliega el backend en Render con las variables de `backend/.env`.
2. Configura `BACKEND_API_URL` en Vercel con la URL pública del backend.
3. Añade el dominio del frontend a la configuración de CORS del backend.

#### Opción combinada en Vercel

El repositorio incluye `vercel.json` con `experimentalServices` para frontend y backend. Si usas esta opción, configura las variables del backend en Vercel y mantén `BACKEND_API_URL` apuntando al servicio correcto.

### Limitaciones y notas de producción

- **No hay autenticación** ni gestión de usuarios; es una demo orientativa.
- El endpoint `/estimate-copay` usa datos mock y es heredado; el flujo principal es `/analyze-symptom`.
- El esquema de Prisma no se usa en el flujo activo; la fuente de verdad es `supabase/schema.sql`.
- CORS restringido por `ALLOWED_ORIGINS`, rate limiting en `/analyze-symptom`, validación de entrada, timeout de Gemini y logs estructurados con `requestId` ya implementados. Falta añadir cabeceras de seguridad y mantener el aviso médico visible.
- Los datos de centros, costos y coberturas son de demostración; no representan una red médica real.

### Autoría

El prototipo original fue realizado como parte de una asignatura con la participación de **Gonzalo Delgado**, **Jesus Montes** y **Oscar Mesa**. Para la entrega de **Fundamentos de Inteligencia Artificial – Summer Camp 2026**, el proyecto se retomó como trabajo individual y se refactorizó para el alcance actual: integración de Gemini, conexión y validación de Supabase, unificación de la arquitectura, validaciones del backend y documentación técnica. Los autores del prototipo previo se mantienen como reconocimiento histórico.

---

## 🇺🇸 English

### Overview

VIACOPAGO is a full-stack application that turns a natural-language description —for example, “I twisted my ankle” or “I’m short of breath”— into an **initial specialty recommendation** and a **copay estimate** for different insurance plans.

The user describes the case in the chat; the backend classifies the need with **Google Gemini**, validates that the specialty belongs to a controlled list, looks up costs and coverage in **Supabase PostgreSQL**, and applies a deterministic copay calculation. The frontend displays the response and compares the **Basic**, **Standard** and **Premium** plans.

> **Status:** the frontend is deployed on Vercel. The backend requires its environment variables (`GEMINI_API_KEY`, `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`) for the analysis endpoint to work. If the hosted API returns `502` or `503`, check the backend configuration and logs using the `requestId` returned in the response.

### ⚠️ Medical notice

VIACOPAGO **does not diagnose**, **does not prescribe** and **does not replace** a medical consultation. The suggested specialty and copay are orientation estimates based on demonstration data. In an emergency, contact local emergency services immediately. Always consult a qualified healthcare professional before making clinical decisions.

### Real stack

| Layer | Technologies |
|---|---|
| Frontend | **Next.js 14**, **React 18**, **Tailwind CSS** (JavaScript) |
| Backend | **Node.js**, **Express**, **dotenv**, **CORS** |
| AI | **Google Gemini** (`gemini-2.5-flash`) |
| Data | **Supabase PostgreSQL** (`@supabase/supabase-js`) |
| Data schema | `supabase/schema.sql` with constraints, indexes, seeds and RLS |
| Tooling | **npm**, **Nodemon**, **Node Test Runner** |

> **Technical note:** `backend/prisma/schema.prisma` is a legacy schema and is **not part of the active** `/analyze-symptom` flow. The real flow queries Supabase directly. The `openai` dependency is also unused by the active route.

### Features

- 🔎 Natural-language symptom analysis with Gemini.
- 🏥 Classification into a closed list of allowed specialties.
- 💸 Deterministic copay calculation for three plans.
- 📊 Visual comparison of coverage and cost.
- 🔐 Server-side Next.js proxy so keys never reach the browser.
- 📱 Responsive interface built with Tailwind CSS.
- 🧪 Unit tests for copay calculation and specialty normalization.

### Architecture

```text
Browser
   │
   │  Next.js 14 + React 18 + Tailwind
   ▼
Next.js frontend (Vercel)
   │
   │  POST /api/analyze-symptom  (server-side proxy)
   ▼
Express backend (Node.js) — Render or Vercel service
   │
   ├── Google Gemini  → classification and orientation response
   └── Supabase PostgreSQL → facilities, costs and coverage
```

- `frontend/lib/backendProxy.js` forwards requests to the backend using `BACKEND_API_URL`.
- `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` live **only** in `backend/.env`.
- The frontend **does not** need Gemini or Supabase keys; it only needs `BACKEND_API_URL`.
- The backend restricts CORS with `ALLOWED_ORIGINS` (falling back to local origins), applies rate limiting to `/analyze-symptom`, and returns a `requestId` in every response to correlate logs.
- `vercel.json` supports deploying frontend and backend together on Vercel. You can also use the recommended setup: frontend on Vercel, backend on Render and database on Supabase.

### Quick start

**Requirements:** Node.js 20 or newer, npm and a Supabase project.

#### 1. Clone the repository

```bash
git clone https://github.com/Alex-20KD/Estimador_de_Copago_Cobertura.git
cd Estimador_de_Copago_Cobertura
```

#### 2. Configure Supabase

1. Create a Supabase project.
2. Open **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy the project URL and the **service role key** from **Settings → API**.

#### 3. Configure and run the backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=4000
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-2.5-flash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

```bash
npm run dev
# API: http://localhost:4000
# Health: http://localhost:4000/health
```

Verify the connection and data:

```bash
npm run db:verify
```

#### 4. Configure and run the frontend

```bash
cd ../frontend
npm install
cp .env.example .env
```

Edit `frontend/.env` with **one variable only**:

```env
BACKEND_API_URL=http://localhost:4000
```

```bash
npm run dev
# Frontend: http://localhost:3000
```

> **Important:** do not put `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` or any other secret in `frontend/.env` or in `NEXT_PUBLIC_*` variables. The frontend should only know `BACKEND_API_URL`.

### Environment variables

#### Backend (`backend/.env`)

| Variable | Example | Required | Notes |
|---|---|---|---|
| `PORT` | `4000` | No | Express port |
| `GEMINI_API_KEY` | `your_key` | Yes | Backend only |
| `GEMINI_MODEL` | `gemini-2.5-flash` | No | Gemini model |
| `GEMINI_TIMEOUT_MS` | `15000` | No | Gemini request timeout |
| `SUPABASE_URL` | `https://your-project.supabase.co` | Yes | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | `your_service_role_key` | Yes | **Secret:** backend only |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | No | CORS; local origins if omitted |
| `RATE_LIMIT_WINDOW_MS` | `60000` | No | Rate limiting window |
| `RATE_LIMIT_MAX_REQUESTS` | `20` | No | Max requests per IP and window |

#### Frontend (`frontend/.env`)

| Variable | Example | Required | Notes |
|---|---|---|---|
| `BACKEND_API_URL` | `http://localhost:4000` | Yes | Internal backend URL; not a secret |

> **Security:** the Supabase `service_role` key bypasses RLS. Keep it exclusively in the backend and rotate it if it is ever exposed. CORS is restricted with `ALLOWED_ORIGINS`, `/analyze-symptom` has rate limiting, and logs include a `requestId`. If you deploy multiple instances, use a shared store (for example Redis) so the limit is global.

### Endpoints

| Method | Route | Description |
|---|---|---|
| `GET` | `/health` | Service health |
| `POST` | `/analyze-symptom` | Active flow: classifies the symptom, queries Supabase and calculates copays |
| `POST` | `/estimate-copay` | Legacy demo endpoint with local mock data; not used by the main chat |

Example:

```bash
curl -X POST http://localhost:4000/analyze-symptom \
  -H "Content-Type: application/json" \
  -d '{"symptom":"I twisted my ankle"}'
```

The frontend exposes equivalent proxy routes under `frontend/app/api/`:

- `GET /api/health`
- `POST /api/analyze-symptom`
- `POST /api/estimate-copay`

### Project structure

```text
/
├── backend/
│   ├── prisma/              # Legacy schema (not used by the active flow)
│   ├── src/
│   │   ├── controllers/     # analyzeSymptom, estimateCopay
│   │   ├── db/              # Supabase client
│   │   ├── routes/          # Express routes
│   │   ├── services/        # Gemini, copay calculation and legacy mock
│   │   ├── app.js           # Express configuration
│   │   └── server.js        # Server bootstrap
│   └── test/                # Unit tests
├── frontend/
│   ├── app/                 # Next.js App Router and proxy routes
│   ├── components/          # ChatBox, InputBar, MessageBubble
│   └── lib/                 # Backend proxy
├── docs/                    # Architecture, contributions and AI usage log
├── supabase/schema.sql      # Schema, seeds and RLS
└── vercel.json              # Deployment configuration
```

### Tests

```bash
cd backend
npm test
```

The tests cover specialty normalization, the allowed-specialty list and deterministic copay calculation for the three plans.

### Deployment

#### Recommended setup

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase |

1. Deploy the backend on Render with the variables from `backend/.env`.
2. Set `BACKEND_API_URL` in Vercel to the public backend URL.
3. Add the frontend domain to the backend CORS configuration.

#### Combined Vercel setup

The repository includes `vercel.json` with `experimentalServices` for frontend and backend. If you use this option, configure the backend variables in Vercel and keep `BACKEND_API_URL` pointing to the correct service.

### Limitations and production notes

- **There is no authentication** or user management; this is an orientation demo.
- The `/estimate-copay` endpoint uses mock data and is legacy; the main flow is `/analyze-symptom`.
- The Prisma schema is not used by the active flow; the source of truth is `supabase/schema.sql`.
- CORS restricted by `ALLOWED_ORIGINS`, rate limiting on `/analyze-symptom`, input validation, a Gemini timeout and structured logs with `requestId` are implemented. Security headers and keeping the medical notice visible are still pending.
- Facility, cost and coverage data are for demonstration only; they do not represent a real medical network.

### Authorship

The original prototype was built as part of a university course with contributions from **Gonzalo Delgado**, **Jesus Montes** and **Oscar Mesa**. For the **Fundamentals of Artificial Intelligence – Summer Camp 2026** deliverable, the project was resumed as individual work and refactored for the current scope: Gemini integration, Supabase connection and validation, architecture unification, backend validation and technical documentation. The original prototype authors remain credited as historical contributors.

---

## 📄 Licencia / License

Este repositorio no incluye una licencia explícita. Añádela antes de redistribuir o reutilizar el código. / This repository does not include an explicit license. Add one before redistributing or reusing the code.
