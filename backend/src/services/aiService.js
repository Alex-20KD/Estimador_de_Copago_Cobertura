const { GoogleGenerativeAI } = require("@google/generative-ai");

const DEFAULT_TIMEOUT_MS = 15_000;
const MAX_TIMEOUT_MS = 60_000;

/**
 * Error tipado del servicio de IA.
 *
 * El controlador usa `code` para distinguir configuración faltante, timeout,
 * respuesta inválida o fallo del proveedor, y así devolver un estado HTTP
 * claro en lugar de un 502 genérico.
 */
class AiServiceError extends Error {
  constructor(message, code, options = {}) {
    super(message, options);
    this.name = "AiServiceError";
    this.code = code;
  }
}

let genAI = null;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new AiServiceError(
      "GEMINI_API_KEY no está configurada en backend/.env.",
      "AI_NOT_CONFIGURED"
    );
  }

  if (!genAI) {
    genAI = new GoogleGenerativeAI(apiKey);
  }

  return genAI;
}

function resolveTimeoutMs() {
  const configured = Number(process.env.GEMINI_TIMEOUT_MS);
  if (!Number.isFinite(configured) || configured <= 0) {
    return DEFAULT_TIMEOUT_MS;
  }
  return Math.min(configured, MAX_TIMEOUT_MS);
}

function withTimeout(promise, timeoutMs) {
  let timer;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(
        new AiServiceError(
          "El servicio de IA excedió el tiempo de espera.",
          "AI_TIMEOUT"
        )
      );
    }, timeoutMs);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

const allowedSpecialties = new Set([
  "medicina general",
  "cardiologia",
  "pediatria",
  "traumatologia",
  "psiquiatria",
  "psicologia",
  "gastroenterologia",
  "dermatologia",
  "otorrinolaringologia",
  "ginecologia",
  "oncologia",
  "hematologia",
  "cirugia",
  "neurologia",
]);

const systemPrompt = `
Eres un asistente médico amigable, empático y profesional.
Debes responder SIEMPRE en JSON puro válido (sin markdown, sin backticks y sin texto adicional), con esta estructura exacta:
{
  "reply": "Tu respuesta en lenguaje natural y empático para el usuario.",
  "requires_hospital": boolean,
  "specialty": "nombre_de_la_especialidad" | null
}

Reglas obligatorias:
1) Si el mensaje del usuario es saludo, charla casual o conversación no clínica, responde con:
   - "requires_hospital": false
   - "specialty": null
2) Si el usuario menciona síntomas, dolor, accidente, malestar o necesidad de atención médica, responde con:
   - "requires_hospital": true
   - "specialty": Solo puedes elegir estrictamente una de estas especialidades: traumatologia, cardiologia, pediatria, psiquiatria, psicologia, gastroenterologia, dermatologia, otorrinolaringologia, ginecologia, medicina general, oncologia, hematologia, cirugia, neurologia. El valor de "specialty" debe ir siempre en minusculas y estrictamente sin tildes (por ejemplo: cirugia, gastroenterologia, pediatria). Si no detectas ninguna, el valor debe ser null.
3) No inventes especialidades fuera de la lista.
4) Si hay duda clínica, usa "medicina general".
`;

function normalizeSpecialty(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

async function generateMedicalAssistantReply(userMessage) {
  if (typeof userMessage !== "string" || !userMessage.trim()) {
    throw new AiServiceError(
      "El mensaje del usuario está vacío.",
      "AI_INVALID_INPUT"
    );
  }

  const client = getClient();
  const prompt = `${systemPrompt}\n\nMensaje del usuario: ${userMessage.trim()}`;

  // Se usa un identificador estable para que los resultados sean auditables.
  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const model = client.getGenerativeModel({
    model: modelName,
    generationConfig: { temperature: 0 },
  });

  let result;
  try {
    result = await withTimeout(
      model.generateContent(prompt),
      resolveTimeoutMs()
    );
  } catch (error) {
    if (error instanceof AiServiceError) {
      throw error;
    }

    throw new AiServiceError(
      "No se pudo consultar el servicio de IA.",
      "AI_REQUEST_FAILED",
      { cause: error }
    );
  }

  let text;
  try {
    const response = await result.response;
    text = response.text().trim();
  } catch (error) {
    throw new AiServiceError(
      "No se pudo leer la respuesta del servicio de IA.",
      "AI_INVALID_RESPONSE",
      { cause: error }
    );
  }

  if (!text) {
    throw new AiServiceError(
      "El servicio de IA devolvió una respuesta vacía.",
      "AI_EMPTY_RESPONSE"
    );
  }

  return text;
}

module.exports = {
  AiServiceError,
  generateMedicalAssistantReply,
  normalizeSpecialty,
  allowedSpecialties,
};
