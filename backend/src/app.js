const express = require("express");
const cors = require("cors");
const analyzeRoutes = require("./routes/analyzeRoutes");
const copayRoutes = require("./routes/copayRoutes");
const { requestId } = require("./middleware/requestId");
const logger = require("./utils/logger");

const app = express();

// Detrás de Render/Vercel el cliente real llega en X-Forwarded-For.
// Esto permite que el rate limiting use la IP correcta.
app.set("trust proxy", 1);
app.disable("x-powered-by");

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000"
];

function resolveAllowedOrigins(rawOrigins) {
  const configured = String(rawOrigins || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return configured.length > 0 ? configured : DEFAULT_ALLOWED_ORIGINS;
}

const allowedOrigins = resolveAllowedOrigins(process.env.ALLOWED_ORIGINS);

app.use(requestId);

app.use(
  cors({
    origin(origin, callback) {
      // Sin Origin (curl, health checks, server-to-server) se permite.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Se rechaza el encabezado CORS sin lanzar un error 500.
      return callback(null, false);
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept", "X-Request-Id"],
    credentials: false,
    maxAge: 600
  })
);

// Límite pequeño: el chat solo necesita un síntoma corto.
app.use(express.json({ limit: "10kb" }));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/analyze-symptom", analyzeRoutes);
app.use("/estimate-copay", copayRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: "Ruta no encontrada.",
    requestId: req.requestId
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || 500;
  logger.error("http.unhandled_error", {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl,
    status,
    message: err.message
  });

  return res.status(status).json({
    error:
      status >= 500
        ? "Error interno del servidor. Usa el requestId para revisar los logs."
        : err.message,
    requestId: req.requestId
  });
});

module.exports = { app, allowedOrigins };
