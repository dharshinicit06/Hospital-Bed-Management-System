const express = require("express");
const router = express.Router();

const admissionController = require("../controllers/admissionController");

// POST - Assign Bed
router.post("/assign", admissionController.assignBed);

// PUT - Discharge Patient
router.put("/discharge/:id", admissionController.dischargePatient);

// GET - All Admissions
router.get("/all", admissionController.getAllAdmissions);

// GET - Current Admissions (Only Admitted)
router.get("/current", admissionController.getCurrentAdmissions);

module.exports = router;
