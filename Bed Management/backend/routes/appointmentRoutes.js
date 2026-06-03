const express = require("express");
const router = express.Router();
const appointmentController = require("../controllers/appointmentController");

// POST - Book Appointment
router.post("/book", appointmentController.bookAppointment);

// GET - Get All Appointments
router.get("/all", appointmentController.getAllAppointments);

// PUT - Cancel Appointment
router.put("/cancel/:id", appointmentController.cancelAppointment);

// PUT - Complete Appointment
router.put("/complete/:id", appointmentController.completeAppointment);

module.exports = router;