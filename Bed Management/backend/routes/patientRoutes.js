const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");
const patientController = require("../controllers/patientController");

// POST - Register Patient
router.post("/register", patientController.registerPatient);

// GET - Get All Patients
router.get("/all", patientController.getAllPatients);

// GET - Get Patient By ID
router.get("/:id", patientController.getPatientById);

// PUT - Update Patient
router.put("/update/:id", verifyToken, patientController.updatePatient);

// DELETE - Delete Patient
router.delete("/delete/:id", verifyToken, patientController.deletePatient);

module.exports = router;