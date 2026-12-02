require("dotenv").config();

const requiredSpecialties = [
  "medicina general", "cardiologia", "pediatria", "traumatologia",
  "psiquiatria", "psicologia", "gastroenterologia", "dermatologia",
  "otorrinolaringologia", "ginecologia", "oncologia", "hematologia",
  "cirugia", "neurologia"
];

async function fetchAll(supabase, table, columns) {
  const { data, error } = await supabase.from(table).select(columns);
  if (error) throw new Error(`${table}: ${error.message}`);
  return data || [];
}

async function main() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en backend/.env");
  }

  const { getSupabaseClient } = require("../db/supabase");
  const supabase = getSupabaseClient();

  const [facilities, plans, costs] = await Promise.all([
    fetchAll(supabase, "facilities", "id, name, address"),
    fetchAll(supabase, "insurance_plans", "name, coverage_percentage"),
    fetchAll(supabase, "costs", "id, facility_id, specialty_name, consultation_price, coverage_percentage")
  ]);

  const failures = [];
  if (facilities.length === 0) failures.push("No hay centros médicos en facilities.");
  if (plans.length === 0) failures.push("No hay planes en insurance_plans.");
  if (costs.length === 0) failures.push("No hay costos en costs.");

  const specialtiesWithCost = new Set(costs.map((cost) => cost.specialty_name));
  const missingSpecialties = requiredSpecialties.filter((specialty) => !specialtiesWithCost.has(specialty));
  if (missingSpecialties.length) {
    failures.push(`Faltan costos para: ${missingSpecialties.join(", ")}.`);
  }

  const invalidCosts = costs.filter((cost) =>
    !Number.isFinite(Number(cost.consultation_price)) || Number(cost.consultation_price) <= 0 ||
    !Number.isFinite(Number(cost.coverage_percentage)) || Number(cost.coverage_percentage) < 0 || Number(cost.coverage_percentage) > 100
  );
  if (invalidCosts.length) {
    const details = invalidCosts
      .map((cost) => `id=${cost.id}, especialidad=${cost.specialty_name}, precio=${cost.consultation_price}, cobertura=${cost.coverage_percentage}`)
      .join("; ");
    failures.push(`Hay ${invalidCosts.length} costos inválidos: ${details}.`);
  }

  if (failures.length) throw new Error(failures.join(" "));

  console.log(`Base de datos válida: ${facilities.length} centros, ${plans.length} planes y ${costs.length} costos.`);
}

main().catch((error) => {
  console.error(`Validación fallida: ${error.message}`);
  process.exitCode = 1;
});
