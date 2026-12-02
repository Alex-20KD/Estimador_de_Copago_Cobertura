const logger = require("../utils/logger");

/**
 * Limitador de ventana deslizante en memoria.
 *
 * Se exporta la fábrica pura para poder probarla sin levantar Express.
 * En producción con varias instancias conviene usar un almacén compartido
 * (Redis), pero para una demo en una sola instancia es suficiente.
 */
function createRateLimiter({ windowMs, maxRequests } = {}) {
  const window = Number(windowMs) > 0 ? Number(windowMs) : 60_000;
  const limit = Number(maxRequests) > 0 ? Number(maxRequests) : 20;
  const hits = new Map();

  function consume(key) {
    const now = Date.now();
    const cutoff = now - window;
    const bucket = hits.get(key) || [];
    const recent = bucket.filter((timestamp) => timestamp > cutoff);

    if (recent.length >= limit) {
      const retryAfterMs = Math.max(1, window - (now - recent[0]));
      hits.set(key, recent);
      return { allowed: false, retryAfterSeconds: Math.ceil(retryAfterMs / 1000) };
    }

    recent.push(now);
    hits.set(key, recent);

    // Limpieza acotada para que el mapa no crezca sin límite.
    if (hits.size > 5_000) {
      for (const [storedKey, timestamps] of hits.entries()) {
        const active = timestamps.filter((timestamp) => timestamp > cutoff);
        if (active.length === 0) {
          hits.delete(storedKey);
        } else {
          hits.set(storedKey, active);
        }
      }
    }

    return { allowed: true, retryAfterSeconds: 0 };
  }

  function reset() {
    hits.clear();
  }

  return { consume, reset, windowMs: window, maxRequests: limit };
}

function rateLimit(options = {}) {
  const limiter = createRateLimiter({
    windowMs: options.windowMs ?? process.env.RATE_LIMIT_WINDOW_MS,
    maxRequests: options.maxRequests ?? process.env.RATE_LIMIT_MAX_REQUESTS
  });

  return function rateLimitMiddleware(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const result = limiter.consume(key);

    res.setHeader("X-RateLimit-Limit", String(limiter.maxRequests));

    if (!result.allowed) {
      res.setHeader("Retry-After", String(result.retryAfterSeconds));
      logger.warn("rate_limit.exceeded", {
        requestId: req.requestId,
        path: req.originalUrl,
        retryAfterSeconds: result.retryAfterSeconds
      });

      return res.status(429).json({
        error: "Demasiadas solicitudes. Intenta nuevamente en unos segundos.",
        requestId: req.requestId
      });
    }

    return next();
  };
}

module.exports = { createRateLimiter, rateLimit };
