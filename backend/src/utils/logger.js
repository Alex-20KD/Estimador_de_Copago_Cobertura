/**
 * Logger estructurado mínimo (JSON por línea).
 *
 * No registra el texto del síntoma ni credenciales: solo metadatos útiles
 * para diagnosticar un 502 (requestId, código de error, duración, etc.).
 */

function write(level, event, details = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...details
  };

  const line = JSON.stringify(entry);

  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

module.exports = {
  info: (event, details) => write("info", event, details),
  warn: (event, details) => write("warn", event, details),
  error: (event, details) => write("error", event, details)
};
