const { randomUUID } = require("crypto");

/**
 * Asigna un identificador de correlación a cada solicitud.
 *
 * Si el cliente envía X-Request-Id se reutiliza (limitado a 100 caracteres);
 * de lo contrario se genera un UUID. El id se devuelve en la respuesta y se
 * incluye en todos los logs para poder seguir un caso de extremo a extremo.
 */
function requestId(req, res, next) {
  const incoming = req.get("x-request-id");
  const normalized = typeof incoming === "string" ? incoming.trim() : "";

  req.requestId = normalized ? normalized.slice(0, 100) : randomUUID();
  res.setHeader("X-Request-Id", req.requestId);

  next();
}

module.exports = { requestId };
