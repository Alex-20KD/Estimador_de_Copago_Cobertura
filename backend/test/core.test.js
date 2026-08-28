const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeSpecialty, allowedSpecialties } = require("../src/services/aiService");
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
