const test = require("node:test");
const assert = require("node:assert/strict");
const {
  generateMedicalAssistantReply,
  normalizeSpecialty,
  allowedSpecialties
} = require("../src/services/aiService");
const { calculateCopays, clampPercentage } = require("../src/services/copayCalculator");

test("normaliza tildes y mayúsculas de especialidades", () => {
  assert.equal(normalizeSpecialty("  Traumatología "), "traumatologia");
  assert.equal(normalizeSpecialty("CARDIOLOGÍA"), "cardiologia");
  assert.equal(allowedSpecialties.has("traumatologia"), true);
});

test("rechaza una especialidad no permitida", () => {
  assert.equal(allowedSpecialties.has("odontologia"), false);
});

test("calcula copagos deterministas para los tres planes", () => {
  assert.deepEqual(calculateCopays(100, 75), {
    basico: "45.00",
    estandar: "25.00",
    premium: "0.00"
  });
});

test("limita coberturas fuera del rango permitido", () => {
  assert.equal(clampPercentage(-20), 0);
  assert.equal(clampPercentage(150), 100);
  assert.deepEqual(calculateCopays(80, 150), {
    basico: "16.00",
    estandar: "0.00",
    premium: "0.00"
  });
});

test("reporta un error tipado cuando falta GEMINI_API_KEY", async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    await assert.rejects(
      () => generateMedicalAssistantReply("Me duele la cabeza"),
      (error) => error.code === "AI_NOT_CONFIGURED"
    );
  } finally {
    if (previousKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = previousKey;
    }
  }
});
