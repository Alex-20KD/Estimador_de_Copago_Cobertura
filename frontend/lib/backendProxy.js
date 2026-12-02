const backendBaseUrl = (process.env.BACKEND_API_URL || "http://localhost:4000").replace(/\/$/, "");

const DEFAULT_TIMEOUT_MS = 20_000;

function resolveTimeoutMs() {
  const configured = Number(process.env.BACKEND_TIMEOUT_MS);
  return Number.isFinite(configured) && configured > 0
    ? configured
    : DEFAULT_TIMEOUT_MS;
}

export async function proxyToBackend(request, path) {
  const body = await request.text();
  const incomingRequestId = request.headers.get("x-request-id");

  const headers = {
    "Content-Type": request.headers.get("content-type") || "application/json",
    Accept: "application/json"
  };

  if (incomingRequestId) {
    headers["X-Request-Id"] = incomingRequestId;
  }

  try {
    const response = await fetch(`${backendBaseUrl}${path}`, {
      method: request.method,
      headers,
      body: body || undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(resolveTimeoutMs())
    });

    const responseHeaders = {
      "Content-Type":
        response.headers.get("content-type") || "application/json"
    };

    const responseRequestId = response.headers.get("x-request-id");
    if (responseRequestId) {
      responseHeaders["X-Request-Id"] = responseRequestId;
    }

    return new Response(await response.text(), {
      status: response.status,
      headers: responseHeaders
    });
  } catch (error) {
    const isTimeout =
      error?.name === "TimeoutError" || error?.name === "AbortError";

    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: "error",
        event: "backend_proxy.failed",
        path,
        timeout: isTimeout,
        message: error?.message
      })
    );

    return Response.json(
      {
        error: isTimeout
          ? "El servicio de análisis tardó demasiado en responder. Intenta nuevamente."
          : "El servicio de análisis no está disponible. Intenta nuevamente."
      },
      { status: isTimeout ? 504 : 503 }
    );
  }
}
