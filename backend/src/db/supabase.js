const { createClient } = require("@supabase/supabase-js");

let client = null;

/**
 * Crea el cliente de Supabase de forma diferida.
 *
 * Así el servidor puede arrancar y responder /health aunque falten variables,
 * y el error se reporta con claridad cuando se intenta usar la base de datos.
 * La service role key solo debe existir en backend/.env.
 */
function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    const error = new Error(
      "Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en backend/.env"
    );
    error.code = "SUPABASE_NOT_CONFIGURED";
    throw error;
  }

  if (!client) {
    client = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  }

  return client;
}

module.exports = { getSupabaseClient };
