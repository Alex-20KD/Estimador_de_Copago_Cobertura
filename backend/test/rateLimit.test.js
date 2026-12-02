const test = require("node:test");
const assert = require("node:assert/strict");
const { createRateLimiter } = require("../src/middleware/rateLimit");

test("permite N solicitudes y bloquea la siguiente por cliente", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });

  assert.equal(limiter.consume("ip-1").allowed, true);
  assert.equal(limiter.consume("ip-1").allowed, true);

  const blocked = limiter.consume("ip-1");
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);

  // Otro cliente conserva su propio cupo.
  assert.equal(limiter.consume("ip-2").allowed, true);
});

test("reset limpia los contadores del limitador", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 1 });

  assert.equal(limiter.consume("ip-1").allowed, true);
  assert.equal(limiter.consume("ip-1").allowed, false);

  limiter.reset();
  assert.equal(limiter.consume("ip-1").allowed, true);
});
