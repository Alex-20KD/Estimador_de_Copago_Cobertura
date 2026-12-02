const express = require("express");
const { analyzeSymptom } = require("../controllers/analyzeController");
const { rateLimit } = require("../middleware/rateLimit");

const router = express.Router();

// El endpoint público que consume Gemini y Supabase lleva rate limiting.
router.post("/", rateLimit(), analyzeSymptom);

module.exports = router;
