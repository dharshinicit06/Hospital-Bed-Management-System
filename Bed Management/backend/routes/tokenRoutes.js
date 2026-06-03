const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");

const tokenController = require("../controllers/tokenController");

// GET - Display Queue
router.get("/queue", verifyToken, tokenController.displayQueue);

// GET - Queue Statistics
router.get("/stats", verifyToken, tokenController.getQueueStats);

// GET - Current Patient Being Served
router.get("/current", verifyToken, tokenController.getCurrentPatient);

// POST - Generate Token
router.post("/generate", verifyToken, tokenController.generateToken);

// PUT - Call Next Patient
router.put("/next", verifyToken, tokenController.callNextPatient);

// PUT - Complete Token
router.put("/complete/:id", verifyToken, tokenController.completeToken);

module.exports = router;
