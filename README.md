# **VIACOPAGO** ✚

**IA para estimar copagos, sugerir especialidades y reducir la incertidumbre médica en segundos.**

VIACOPAGO es una plataforma full-stack creada para la **HackIAthon de Viamática 2026** que transforma una consulta médica en una experiencia clara, rápida y accionable. El usuario describe un síntoma o tratamiento y la IA devuelve una **estimación de copago**, la **especialidad sugerida** y una **ruta más informada** para decidir dónde atenderse.

---

---

## 📸 Vista Previa del Agente

| Landing Page Principal | Interfaz de Chat con IA |
| :---: | :---: |
| ![Landing Page](./frontend/public/screenshot-landing.png) | ![Chat Area](./frontend/public/screenshot-chat.png) |

---

## 🚨 Definición del problema

### Contexto

Cuando una persona presenta un síntoma, debe tomar dos decisiones iniciales: a qué especialidad acudir y cuánto podría pagar por la atención. Esta información suele estar distribuida entre cartillas médicas, planes de seguro y centros de salud; además, el usuario normalmente la busca usando lenguaje cotidiano, no términos clínicos. El resultado es un proceso lento, confuso y difícil de comparar antes de solicitar una cita.

### Problema específico

Los usuarios no disponen de una herramienta única que convierta la descripción de un síntoma en una orientación inicial de especialidad y en una estimación transparente de copago, basada en los costos y coberturas registrados para los centros médicos disponibles.

### Impacto

La falta de claridad puede provocar que el usuario posponga la búsqueda de atención, consulte una especialidad que no corresponde a su necesidad inicial o desconozca el costo aproximado que deberá asumir. VIACOPAGO no diagnostica ni sustituye a un profesional de la salud: reduce la incertidumbre administrativa y orienta al usuario para que pueda decidir su siguiente paso con mejor información.

### Justificación técnica

El problema requiere interpretar texto libre y convertirlo en una categoría controlada; una búsqueda tradicional por palabras clave no cubre bien expresiones como “me torcí el tobillo” o “me falta el aire”. Por ello, VIACOPAGO usa un modelo de lenguaje para clasificar la necesidad en una especialidad permitida. Después consulta datos estructurados en Supabase —centros, precios de consulta y porcentajes de cobertura— y aplica un cálculo determinista de copago. Esta combinación permite respuestas conversacionales, consistentes, auditables y conectadas con datos reales del sistema.

### Alcance y solución

| Necesidad detectada | Respuesta de VIACOPAGO |
|---|---|
| Incertidumbre sobre costos médicos | Calcula copagos a partir de precios y coberturas almacenados en Supabase. |
| Dificultad para elegir especialidad | Interpreta el síntoma con IA y limita la respuesta a especialidades válidas. |
| Comparación manual de opciones | Presenta el centro disponible y los valores para los planes Básico, Estándar y Premium. |
| Información fragmentada | Integra conversación, consulta de datos y cálculo en una sola interfaz. |

---

## 🧠 Propuesta de valor

VIACOPAGO combina **lenguaje natural + lógica determinística + consulta estructurada**:

1. El usuario describe su caso en lenguaje cotidiano.
2. La IA interpreta el síntoma y normaliza la especialidad.
3. El backend consulta la base de datos y calcula el copago.
4. El frontend muestra resultados con una experiencia moderna, responsiva y simple.

**Resultado:** menos fricción, mejor orientación y una demo que se siente real.

---

## 🧰 Stack tecnológico

| Capa | Tecnologías |
|---|---|
| Frontend | **Next.js 14**, **React 18**, **Tailwind CSS** |
| Backend | **Node.js**, **Express**, **Nodemon** |
| IA | **Google Gemini API** |
| Datos | **Supabase**, **PostgreSQL**, **Prisma** |
| UI/UX | Diseño responsivo, tarjetas suaves, jerarquía visual clara |
| Tooling | **dotenv**, **CORS**, scripts de desarrollo y build |

---

## ✨ Características principales

- 🔎 **Análisis de síntomas en lenguaje natural**
- 💸 **Estimación de copago**
- 🏥 **Sugerencia de especialidad médica**
- 📊 **Comparación visual de cobertura**
- 📱 **Interfaz responsive y moderna**
- ⚡ **Arquitectura preparada para escalar**

---

## 🏗️ Arquitectura del proyecto

El flujo de integraciones y la responsabilidad de cada componente están documentados en [docs/arquitectura.md](./docs/arquitectura.md). El registro auditable del uso de IA está en [docs/registro-copiloto.md](./docs/registro-copiloto.md). La modalidad individual, los aportes y las evidencias de prompts están en [docs/aportes-y-prompts.md](./docs/aportes-y-prompts.md).

El proyecto está organizado en una estructura limpia y escalable:

```bash
/
├── frontend/   # Next.js + Tailwind CSS
├── backend/    # Express + IA + acceso a datos
└── README.md
```

### Frontend
- `app/page.js`: landing page principal
- `app/chat/page.js`: interfaz del chatbot
- `components/`: componentes reutilizables de UI

### Backend
- `src/server.js`: servidor principal
- rutas API para análisis y cálculo
- integración con Supabase y Gemini

---

## 🚀 Instalación y uso

### 1) Clonar el repositorio

```bash
git clone <URL_DEL_REPO>
cd Estimador_de_Copago_Cobertura
```

### 2) Instalar backend

```bash
cd backend
npm install
```

### 3) Configurar variables de entorno del backend

Crear `backend/.env` basado en `.env.example`:

```bash
PORT=4000
DATABASE_URL=postgresql://postgres:password@localhost:5432/copay?schema=public
OPENAI_API_KEY=tu_clave
OPENAI_MODEL=gpt-4o-mini
```

### 4) Instalar frontend

```bash
cd ../frontend
npm install
```

### 5) Configurar variables de entorno del frontend

Crear `frontend/.env` basado en `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
GEMINI_API_KEY=tu_clave_gemini
SUPABASE_SERVICE_KEY=tu_service_role_key
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

### 6) Ejecutar el proyecto

**Backend**
```bash
cd backend
npm run dev
```

**Frontend**
```bash
cd frontend
npm run dev
```

---

## 🎨 Experiencia visual

- Diseño **moderno, responsivo y limpio**
- Paleta visual basada en **blanco, verde esmeralda, dorado y rojo**
- Componentes con bordes redondeados y sombras suaves
- Flujo centrado en conversación y toma de decisión rápida

---

## 🤖 Lógica de IA

La estimación no depende solo de una respuesta generativa. El flujo usa una aproximación híbrida:

- **Interpretación del síntoma** con IA
- **Normalización de especialidad**
- **Consulta estructurada a datos médicos**
- **Cálculo de copago según plan y cobertura**

Esto ayuda a obtener resultados más consistentes, explicables y útiles para demo y evaluación técnica.

---

## 👥 Autoría y alcance de esta entrega

El prototipo original fue realizado anteriormente como parte de una asignatura, con participación de Gonzalo Delgado, Jesus Montes y Oscar Mesa. Para esta entrega de **Fundamentos de Inteligencia Artificial – Summer Camp 2026**, el proyecto se retoma como trabajo individual y se refactoriza para cumplir el alcance actual.

La persona que presenta esta versión es responsable de los cambios incorporados para esta convocatoria: integración y configuración de Gemini, conexión y validación de Supabase, unificación de la arquitectura, validaciones del backend y documentación técnica.

Los autores del prototipo previo se mantienen como reconocimiento histórico; no forman parte del equipo de esta entrega. Por tanto, la presentación actual respeta el límite de un integrante establecido en la rúbrica.

---

## ✅ Valor para el jurado

VIACOPAGO demuestra:

- capacidad de **resolver un problema real**
- uso práctico de **IA aplicada**
- experiencia visual **lista para usuarios reales**
- arquitectura **escalable y mantenible**

---

## 📦 Deploy sugerido

| Componente | Plataforma recomendada |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Base de datos | Supabase |

---

> **VIACOPAGO**: menos dudas, más claridad, mejor decisión. ✚
