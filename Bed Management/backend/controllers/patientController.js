const db = require("../config/db");

// POST - Register Patient
exports.registerPatient = (req, res) => {
  const { name, age, gender, phoneNumber, symptoms } = req.body;

  // Validation
  if (!name || !name.toString().trim()) {
    return res.status(400).json({
      message: "Patient name is required.",
    });
  }

  if (!age || isNaN(age) || age < 0 || age > 150) {
    return res.status(400).json({
      message: "Valid age is required.",
    });
  }

  if (!gender || !gender.toString().trim()) {
    return res.status(400).json({
      message: "Gender is required.",
    });
  }

  if (!phoneNumber || !/^\d{10}$/.test(phoneNumber.toString().trim())) {
    return res.status(400).json({
      message: "Phone number must be exactly 10 digits.",
    });
  }

  const query = "CALL register_patient(?, ?, ?, ?, ?)";

  db.query(query, [name, age, gender, phoneNumber, symptoms], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Error registering patient",
        error: err.message,
      });
    }

    res.status(201).json({
      message: "Patient Registered Successfully",
      patientId: result?.insertId || result?.[0]?.[0]?.patientId,
    });
  });
};

// GET - Fetch All Patients
exports.getAllPatients = (req, res) => {
  const query = "SELECT * FROM patient ORDER BY patientId DESC";

  db.query(query, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(200).json({
      message: "Patients fetched successfully",
      patients: result,
    });
  });
};

// GET - Fetch Patient By ID
exports.getPatientById = (req, res) => {
  const patientId = req.params.id;

  const query = "SELECT * FROM patient WHERE patientId = ?";

  db.query(query, [patientId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Error fetching patient",
        error: err.message,
      });
    }

    if (result.length === 0) {
      return res.status(404).json({
        message: "Patient not found",
      });
    }

    res.status(200).json({
      message: "Patient fetched successfully",
      patient: result[0],
    });
  });
};

// PUT - Update Patient
exports.updatePatient = (req, res) => {
  const patientId = req.params.id;
  const { name, age, gender, phoneNumber, symptoms } = req.body;

  // Validation
  if (!name || !name.toString().trim()) {
    return res.status(400).json({
      message: "Patient name is required.",
    });
  }

  if (!age || isNaN(age) || age < 0 || age > 150) {
    return res.status(400).json({
      message: "Valid age is required.",
    });
  }

  if (!gender || !gender.toString().trim()) {
    return res.status(400).json({
      message: "Gender is required.",
    });
  }

  if (!phoneNumber || !/^\d{10}$/.test(phoneNumber.toString().trim())) {
    return res.status(400).json({
      message: "Phone number must be exactly 10 digits.",
    });
  }

  const query = `
    UPDATE patient
    SET name = ?, age = ?, gender = ?, phoneNumber = ?, symptoms = ?
    WHERE patientId = ?
  `;

  db.query(query, [name, age, gender, phoneNumber, symptoms, patientId], (err) => {
    if (err) {
      return res.status(500).json({
        message: "Error updating patient",
        error: err.message,
      });
    }

    res.status(200).json({
      message: "Patient updated successfully",
    });
  });
};

// DELETE - Delete Patient
exports.deletePatient = (req, res) => {
  const patientId = req.params.id;

  const deleteTokensQuery = "DELETE FROM token WHERE patientId = ?";
  const deleteAppointmentsQuery = "DELETE FROM appointment WHERE patientId = ?";
  const deleteAdmissionsQuery = "DELETE FROM admission WHERE patientId = ?";
  const deletePatientQuery = "DELETE FROM patient WHERE patientId = ?";

  db.query(deleteTokensQuery, [patientId], (err) => {
    if (err) {
      return res.status(500).json({
        message: "Error deleting related tokens for patient",
        error: err.message,
      });
    }

    db.query(deleteAppointmentsQuery, [patientId], (err) => {
      if (err) {
        return res.status(500).json({
          message: "Error deleting related appointments for patient",
          error: err.message,
        });
      }

      db.query(deleteAdmissionsQuery, [patientId], (err) => {
        if (err) {
          return res.status(500).json({
            message: "Error deleting related admissions for patient",
            error: err.message,
          });
        }

        db.query(deletePatientQuery, [patientId], (err) => {
          if (err) {
            return res.status(500).json({
              message: "Error deleting patient",
              error: err.message,
            });
          }

          res.status(200).json({
            message: "Patient deleted successfully",
          });
        });
      });
    });
  });
};