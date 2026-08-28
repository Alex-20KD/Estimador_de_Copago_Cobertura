# Aportes y registro individual de prompts

## Modalidad de trabajo

| Modalidad de esta entrega | Integrantes actuales | Distribución de aportes |
|---|---:|---:|
| Individual | 1 | 100 % |

Esta entrega se presenta de forma individual. Por ello, el requisito de dividir porcentajes y presentar registros separados para una pareja no aplica. La persona que presenta el proyecto asume el 100 % de los cambios realizados para esta convocatoria.

## Aportes técnicos de la versión presentada

| Componente | Aporte verificable |
|---|---|
| Datos | Creación del esquema reproducible de Supabase, datos iniciales y comando `npm run db:verify`. |
| Backend | Configuración de variables de entorno, modelo Gemini estable, validación de salida JSON y consulta de datos. |
| Arquitectura | Unificación del flujo: Next.js actúa como proxy y Express concentra la lógica de negocio. |
| Documentación | Definición del problema, diagrama de arquitectura, registro de IA y documentación de esta autoría. |

## Evidencia individual de uso de IA

Las siguientes entradas corresponden a la sesión de refactorización de esta entrega. Antes de presentar, agrega capturas propias de la conversación si el docente solicita evidencia visual adicional.

| Fecha | Herramienta y modelo/version | Objetivo | Prompt o nombre del archivo de evidencia | Resultado aplicado |
|---|---|---|---|---|
| 2026-08-28 | Codex Terra Light | Analizar requisitos | “Verifica si mi proyecto cumple con lo que se pide.” | Matriz de cumplimiento y plan de mejoras. |
| 2026-08-28 | Codex Terra Light | Implementar base de datos | “Arregla el procesamiento de datos para que cumpla en su totalidad.” | `supabase/schema.sql`, `backend/src/scripts/verifyDatabase.js` y validación de Supabase. |
| 2026-08-28 | Codex Terra Light | Unificar arquitectura | “Arregla la arquitectura funcional.” | Proxy de Next.js, Express como API única y configuración `BACKEND_API_URL`. |
| 2026-08-28 | Codex Terra Light | Completar documentación | “Implementa el punto 4.” | `docs/arquitectura.md`, `docs/registro-copiloto.md` y actualización del README. |

No incluyas claves de API, tokens, URL privadas ni información personal en las capturas.
