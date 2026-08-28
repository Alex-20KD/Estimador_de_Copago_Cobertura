# Arquitectura de implementación

## Diagrama de integraciones y flujo de datos

```mermaid
flowchart LR
    U[Usuario] --> F[Frontend: Next.js / React]
    F -->|POST /api/analyze-symptom| P[Route Handler: proxy]
    P -->|POST /analyze-symptom| B[Backend: Express]
    B -->|texto del síntoma + prompt| G[Google Gemini 2.5 Flash]
    G -->|JSON: reply, requires_hospital, specialty| B
    B -->|consulta de centros, precios y cobertura| S[(Supabase PostgreSQL)]
    S -->|facilities + costs| B
    B -->|respuesta y copagos por plan| P
    P --> F
    F --> U
```

## Responsabilidades

| Componente | Responsabilidad | Datos que recibe y entrega |
|---|---|---|
| Frontend | Recibe el síntoma y presenta la respuesta y los copagos. | Envía `symptom`; recibe mensaje, especialidad, centro y copagos. |
| Proxy de Next.js | Comunica la interfaz con Express sin exponer secretos al navegador. | Reenvía la solicitud y la respuesta sin aplicar reglas de negocio. |
| Express | Orquesta la inferencia, valida la respuesta de IA y calcula los copagos. | Envía texto a Gemini; consulta Supabase; devuelve JSON al frontend. |
| Gemini | Clasifica el caso en una especialidad permitida y redacta la orientación inicial. | Recibe síntoma y prompt; devuelve JSON estructurado. |
| Supabase | Almacena centros, costos por especialidad y porcentajes de cobertura. | Devuelve datos estructurados para el cálculo. |

Las claves `GEMINI_API_KEY` y `SUPABASE_SERVICE_ROLE_KEY` existen únicamente en `backend/.env`; nunca se envían al navegador.
