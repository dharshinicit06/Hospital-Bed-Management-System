const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");

const bedController = require("../controllers/bedController");

// GET - All Beds
router.get("/all", bedController.getAllBeds);

// GET - All Wards
router.get("/wards", bedController.getAllWards);

// GET - Available Beds by Type
router.get("/available/:type", bedController.getAvailableBedsByType);

// POST - Add Bed
router.post("/add", verifyToken, bedController.addBed);

// PUT - Update Bed
router.put("/update/:id", verifyToken, bedController.updateBed);

// DELETE - Delete Bed
router.delete("/delete/:id", verifyToken, bedController.deleteBed);

module.exports = router;
