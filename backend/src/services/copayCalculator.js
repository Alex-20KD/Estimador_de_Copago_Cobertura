function clampPercentage(value) {
  return Math.min(100, Math.max(0, value));
}

function calculateCopays(consultationPrice, baseCoveragePercentage) {
  const safePrice = Number(consultationPrice) || 0;
  const baseCoverage = clampPercentage(Number(baseCoveragePercentage) || 0);
  const copayBasico = safePrice * (1 - clampPercentage(baseCoverage - 20) / 100);
  const copayEstandar = safePrice * (1 - baseCoverage / 100);
  const copayPremium = safePrice * (1 - 100 / 100);

  return {
    basico: copayBasico.toFixed(2),
    estandar: copayEstandar.toFixed(2),
    premium: copayPremium.toFixed(2)
  };
}

module.exports = { clampPercentage, calculateCopays };
