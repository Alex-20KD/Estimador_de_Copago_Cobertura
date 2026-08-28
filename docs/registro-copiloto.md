# Registro auditable del uso de IA como copiloto

> Completar con evidencia real antes de entregar. No se deben declarar prompts, modelos o aportes que no correspondan al trabajo efectuado.

## IA integrada en el producto

| Campo | Registro |
|---|---|
| Proveedor | Google Gemini API |
| Modelo configurado | `gemini-2.5-flash` |
| SDK | `@google/generative-ai` versión indicada en `backend/package.json` |
| Configuración | `temperature: 0` |
| Finalidad | Clasificar síntomas en una especialidad permitida y generar una orientación inicial. |
| Restricción de salida | JSON con `reply`, `requires_hospital` y `specialty`. |

El prompt de producción se mantiene en `backend/src/services/aiService.js`. Incluye las especialidades admitidas, la prohibición de inventar categorías y el comportamiento para mensajes no clínicos.

## Registro de apoyo de IA durante el desarrollo

Registro individual de la persona que presenta esta entrega. Las solicitudes se conservaron en la conversación de desarrollo con Codex; se recomienda adjuntar capturas propias antes de la presentación.

| Integrante | Herramienta y modelo/version | Fecha | Objetivo | Prompt o enlace a evidencia | Resultado aplicado |
|---|---|---|---|---|---|
| Autor de la entrega | Codex Terra Light | 2026-08-28 | Analizar los requisitos de la rúbrica y detectar incumplimientos técnicos y documentales. | “Verifica si mi proyecto cumple con lo que se pide; explica qué cumple y qué falta.” | Se identificaron y priorizaron la validación de datos, la arquitectura única, la definición del problema y la documentación de IA. |
| Autor de la entrega | Codex Terra Light | 2026-08-28 | Implementar la base de datos verificable para el estimador de copagos. | “Arregla el procesamiento de datos para que cumpla en su totalidad.” | Se añadieron `supabase/schema.sql`, datos de centros/planes/costos y el comando `npm run db:verify`; la base quedó validada con 14 centros, 3 planes y 36 costos. |
| Autor de la entrega | Codex Terra Light | 2026-08-28 | Unificar la arquitectura del modelo y de las APIs. | “Arregla la arquitectura funcional porque existen dos implementaciones distintas de la API.” | Express quedó como núcleo de negocio, Gemini y Supabase; Next.js funciona como proxy y el frontend consume `/api/analyze-symptom`. |
| Autor de la entrega | Codex Terra Light | 2026-08-28 | Completar la documentación técnica exigida por la rúbrica. | “Implementa la documentación y el registro de uso de IA.” | Se documentaron problema, arquitectura, modelo Gemini configurado, aportes y registro de prompts. |

## Prompts técnicos relevantes del producto

1. **Clasificación y respuesta médica.** El prompt de sistema instruye al modelo a responder JSON válido, distinguir conversación no clínica de síntomas y seleccionar una única especialidad de una lista controlada.
2. **Normalización y seguridad.** La respuesta de Gemini se valida en el backend: se analiza como JSON y la especialidad se normaliza y comprueba contra una lista permitida antes de consultar la base de datos.

## Evidencia mínima para evaluación

- Captura o exportación de los prompts de cada integrante desde su propia cuenta.
- Modelo y versión usados en cada evidencia.
- Fecha, objetivo técnico y archivo o decisión resultante.
- Porcentaje de aporte técnico de cada integrante, si el proyecto se presenta en pareja.
