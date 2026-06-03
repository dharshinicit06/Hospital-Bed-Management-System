const db = require("../config/db");

const validateAppointmentData = ({ patientId, doctorId, appointmentDate, appointmentTime, reason }) => {
  if (!patientId) return "Patient is required.";
  if (!doctorId) return "Doctor is required.";
  if (!appointmentDate) return "Appointment date is required.";
  if (!appointmentTime) return "Appointment time is required.";
  if (!reason || !reason.trim()) return "Reason for appointment is required.";
  return null;
};

// POST - Book Appointment
exports.bookAppointment = (req, res) => {
  const { patientId, doctorId, appointmentDate, appointmentTime, reason } = req.body;
  const validationError = validateAppointmentData({ patientId, doctorId, appointmentDate, appointmentTime, reason });

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const query = "INSERT INTO appointment (patientId, doctorId, appointmentDate, appointmentTime, reason, status) VALUES (?, ?, ?, ?, ?, 'Booked')";

  db.query(query, [patientId, doctorId, appointmentDate, appointmentTime, reason], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Appointment booking failed",
        error: err.message,
      });
    }

    res.status(201).json({
      message: "Appointment booked successfully",
      appointmentId: result.insertId,
    });
  });
};

// GET - View All Appointments
exports.getAllAppointments = (req, res) => {
  const query = `
    SELECT a.appointmentId, p.name AS patientName, d.doctorName,
           a.appointmentDate, a.appointmentTime, a.status, a.reason
    FROM appointment a
    JOIN patient p ON a.patientId = p.patientId
    JOIN doctor d ON a.doctorId = d.doctorId
    ORDER BY a.appointmentId DESC
  `;

  db.query(query, (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Error fetching appointments",
        error: err.message,
      });
    }

    res.status(200).json({
      message: "Appointments fetched successfully",
      appointments: result,
    });
  });
};

const updateAppointmentStatus = (appointmentId, status, res, successMessage) => {
  const query = "UPDATE appointment SET status = ? WHERE appointmentId = ?";

  db.query(query, [status, appointmentId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: `Error updating appointment status to ${status}`,
        error: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    res.status(200).json({
      message: successMessage,
      appointmentId,
      status,
    });
  });
};

// PUT - Cancel Appointment
exports.cancelAppointment = (req, res) => {
  const appointmentId = req.params.id;
  updateAppointmentStatus(appointmentId, "Cancelled", res, "Appointment cancelled successfully");
};

// PUT - Complete Appointment
exports.completeAppointment = (req, res) => {
  const appointmentId = req.params.id;
  updateAppointmentStatus(appointmentId, "Completed", res, "Appointment marked as completed");
};