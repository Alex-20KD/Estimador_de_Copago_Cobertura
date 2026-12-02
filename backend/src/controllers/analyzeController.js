const {
    generateMedicalAssistantReply,
    normalizeSpecialty,
    allowedSpecialties
} = require('../services/aiService');
const { getSupabaseClient } = require('../db/supabase');
const { calculateCopays } = require('../services/copayCalculator');
const logger = require('../utils/logger');

const AI_ERROR_STATUS = {
    AI_NOT_CONFIGURED: 503,
    AI_INVALID_INPUT: 400,
    AI_TIMEOUT: 504,
    AI_EMPTY_RESPONSE: 502,
    AI_INVALID_RESPONSE: 502,
    AI_REQUEST_FAILED: 502
};

const AI_ERROR_MESSAGES = {
    AI_NOT_CONFIGURED:
        "El servicio de IA no está configurado en el servidor (GEMINI_API_KEY).",
    AI_INVALID_INPUT: "El mensaje enviado no es válido.",
    AI_TIMEOUT:
        "El servicio de IA tardó demasiado en responder. Intenta nuevamente.",
    AI_EMPTY_RESPONSE:
        "El servicio de IA devolvió una respuesta vacía. Intenta nuevamente.",
    AI_INVALID_RESPONSE:
        "No pude interpretar la respuesta del servicio de IA. Intenta nuevamente.",
    AI_REQUEST_FAILED:
        "No pude procesar tu mensaje en este momento. Intenta nuevamente, por favor."
};

async function fetchCostsBySpecialty(specialty) {
    const supabase = getSupabaseClient();

    return supabase
        .from('facilities')
        .select(`
            name,
            address,
            costs!inner (
                consultation_price,
                coverage_percentage,
                specialty_name
            )
        `)
        .eq('costs.specialty_name', specialty);
}

function respondToAiError(error, requestId, res) {
    const code = error?.code || "AI_REQUEST_FAILED";
    const status = AI_ERROR_STATUS[code] || 502;

    logger.error("analyze.ai_failed", {
        requestId,
        code,
        message: error?.message,
        cause: error?.cause?.message
    });

    return res.status(status).json({
        botReply: AI_ERROR_MESSAGES[code] || AI_ERROR_MESSAGES.AI_REQUEST_FAILED,
        hospitalData: null,
        requestId
    });
}

async function analyzeSymptom(req, res) {
    const requestId = req.requestId || "unknown";
    const startedAt = Date.now();

    try {
        const rawMessage = req.body?.message ?? req.body?.symptom;

        if (typeof rawMessage !== "string") {
            return res.status(400).json({
                error: "El campo 'message' o 'symptom' debe ser texto.",
                requestId
            });
        }

        const symptom = rawMessage.trim();

        if (!symptom || symptom.length > 300) {
            return res.status(400).json({
                error: "El mensaje excede el límite de caracteres permitido o está vacío.",
                requestId
            });
        }

        logger.info("analyze.started", {
            requestId,
            symptomLength: symptom.length
        });

        let geminiRawReply;
        try {
            geminiRawReply = await generateMedicalAssistantReply(symptom);
        } catch (error) {
            return respondToAiError(error, requestId, res);
        }

        const cleanedGeminiReply = String(geminiRawReply ?? "")
            .replace(/```json|```/gi, "")
            .trim();

        let parsed;
        try {
            parsed = JSON.parse(cleanedGeminiReply);
        } catch (parseError) {
            logger.error("analyze.ai_invalid_json", {
                requestId,
                message: parseError.message,
                outputLength: cleanedGeminiReply.length
            });

            return res.status(502).json({
                botReply:
                    "No pude procesar tu mensaje en este momento. Intenta nuevamente, por favor.",
                hospitalData: null,
                requestId
            });
        }

        const reply =
            typeof parsed?.reply === "string" && parsed.reply.trim()
                ? parsed.reply.trim()
                : "Gracias por escribir. ¿Puedes contarme un poco más para orientarte mejor?";

        const requiresHospital = parsed?.requires_hospital === true;
        const normalizedSpecialty =
            parsed?.specialty == null ? null : normalizeSpecialty(parsed.specialty);

        if (
            requiresHospital &&
            (!normalizedSpecialty || !allowedSpecialties.has(normalizedSpecialty))
        ) {
            logger.warn("analyze.invalid_specialty", {
                requestId,
                specialty: normalizedSpecialty
            });

            return res.status(502).json({
                botReply:
                    "No pude identificar la especialidad médica correctamente. Intenta describir tu síntoma con más detalle.",
                hospitalData: null,
                requestId
            });
        }

        if (!requiresHospital) {
            logger.info("analyze.completed", {
                requestId,
                requiresHospital: false,
                durationMs: Date.now() - startedAt
            });

            return res.json({
                botReply: reply,
                hospitalData: null,
                requestId
            });
        }

        let facilities;
        try {
            const result = await fetchCostsBySpecialty(normalizedSpecialty);
            if (result.error) {
                throw result.error;
            }
            facilities = result.data;
        } catch (error) {
            logger.error("analyze.database_failed", {
                requestId,
                specialty: normalizedSpecialty,
                code: error?.code,
                message: error?.message
            });

            return res.status(503).json({
                botReply:
                    "No pudimos consultar los costos en este momento. Intenta nuevamente en unos minutos.",
                hospitalData: null,
                requestId
            });
        }

        const formattedResults = (Array.isArray(facilities) ? facilities : []).flatMap(
            (facility) => {
                const costRows = Array.isArray(facility.costs) ? facility.costs : [];

                return costRows.map((cost) => {
                    const consultationPrice = Number(cost.consultation_price) || 0;
                    const copays = calculateCopays(
                        consultationPrice,
                        cost.coverage_percentage
                    );

                    return {
                        hospital: facility.name ?? "Hospital no disponible",
                        location: facility.address ?? "Ubicación no disponible",
                        specialty: normalizedSpecialty,
                        original_price: consultationPrice.toFixed(2),
                        copays
                    };
                });
            }
        );

        logger.info("analyze.completed", {
            requestId,
            requiresHospital: true,
            specialty: normalizedSpecialty,
            results: formattedResults.length,
            durationMs: Date.now() - startedAt
        });

        return res.json({
            botReply: reply,
            hospitalData: formattedResults[0] ?? null,
            requestId
        });
    } catch (error) {
        logger.error("analyze.unexpected_error", {
            requestId,
            message: error?.message,
            durationMs: Date.now() - startedAt
        });

        return res.status(500).json({
            botReply:
                "Tuvimos un inconveniente procesando tu consulta. Intenta nuevamente en unos minutos.",
            hospitalData: null,
            requestId
        });
    }
}

module.exports = { analyzeSymptom };
