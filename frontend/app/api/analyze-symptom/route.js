import { proxyToBackend } from "../../../lib/backendProxy";

// Next.js no contiene lógica de negocio: esta ruta solo envía la solicitud a Express.
export async function POST(request) {
  return proxyToBackend(request, "/analyze-symptom");
}
