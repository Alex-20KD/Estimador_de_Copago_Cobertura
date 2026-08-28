const backendBaseUrl = (process.env.BACKEND_API_URL || "http://localhost:4000").replace(/\/$/, "");

export async function proxyToBackend(request, path) {
  const body = await request.text();
  try {
    const response = await fetch(`${backendBaseUrl}${path}`, {
      method: request.method,
      headers: {
        "Content-Type": request.headers.get("content-type") || "application/json",
        Accept: "application/json"
      },
      body: body || undefined,
      cache: "no-store"
    });
    return new Response(await response.text(), {
      status: response.status,
      headers: { "Content-Type": response.headers.get("content-type") || "application/json" }
    });
  } catch (error) {
    console.error(`No se pudo conectar con el backend (${path}):`, error.message);
    return Response.json({ error: "El servicio de análisis no está disponible. Intenta nuevamente." }, { status: 503 });
  }
}
