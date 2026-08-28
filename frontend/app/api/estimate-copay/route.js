import { proxyToBackend } from "../../../lib/backendProxy";

// Express es la única fuente de cálculo de copagos y acceso a Supabase.
export async function POST(request) {
  return proxyToBackend(request, "/estimate-copay");
}
