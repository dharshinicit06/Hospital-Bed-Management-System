const express = require("express");
const router = express.Router();
const staffController = require("../controllers/staffController");
const { verifyToken } = require("../middleware/authMiddleware");

// POST - Add Staff
router.post("/add", verifyToken, staffController.addStaff);

// GET - All Staff
router.get("/all", staffController.getAllStaff);

// GET - Staff by ID
router.get("/:id", staffController.getStaffById);

// PUT - Update Staff
router.put("/update/:id", verifyToken, staffController.updateStaff);

// DELETE - Delete Staff
router.delete("/delete/:id", verifyToken, staffController.deleteStaff);

module.exports = router;
