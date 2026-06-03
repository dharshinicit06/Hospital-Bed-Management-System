const express = require("express");
const router = express.Router();
const doctorController = require("../controllers/doctorController");
const { verifyToken } = require("../middleware/authMiddleware");

// POST - Add Doctor (Admin Protected)
router.post("/add", verifyToken, doctorController.addDoctor);

// GET - Get All Doctors
router.get("/all", verifyToken, doctorController.getAllDoctors);

// GET - Get Doctor by ID
router.get("/:id", verifyToken, doctorController.getDoctorById);

// GET - Get Doctors by Department
router.get("/department/:deptId", verifyToken, doctorController.getDoctorsByDepartment);

// PUT - Update Doctor
router.put("/update/:id", verifyToken, doctorController.updateDoctor);

// DELETE - Delete Doctor
router.delete("/delete/:id", verifyToken, doctorController.deleteDoctor);

module.exports = router;