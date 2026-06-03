const db = require("../config/db");

// POST - Assign Bed + Admit Patient
exports.assignBed = (req, res) => {
  const { patientId, doctorId, bedType, admissionDate, reason } = req.body;

  if (!patientId || !doctorId || !bedType) {
    return res.status(400).json({
      message: "Patient, doctor, and bed type are required for admission.",
    });
  }

  const normalizedBedType = String(bedType).trim();
  const targetDate = admissionDate ? admissionDate : new Date();
  const admissionReason = reason ? String(reason).trim() : "General admission";

  const findBedQuery = `
    SELECT b.bedId
    FROM bed b
    LEFT JOIN ward w ON b.wardId = w.wardId
    WHERE LOWER(b.bedStatus) = 'available'
      AND (
        LOWER(b.bedType) = LOWER(?)
        OR LOWER(w.wardType) = LOWER(?)
      )
    LIMIT 1
  `;

  db.query(findBedQuery, [normalizedBedType, normalizedBedType], (err, availableBed) => {
    if (err) {
      return res.status(500).json({
        message: "Error searching for available bed",
        error: err.message,
      });
    }

    if (!availableBed.length) {
      return res.status(404).json({
        message: `No available ${normalizedBedType} bed found.`,
      });
    }

    const bedId = availableBed[0].bedId;
    const insertAdmissionQuery = `
      INSERT INTO admission (patientId, doctorId, bedId, admissionDate, admissionStatus, reason)
      VALUES (?, ?, ?, ?, 'Admitted', ?)
    `;

    db.query(
      insertAdmissionQuery,
      [patientId, doctorId, bedId, targetDate, admissionReason],
      (insertErr, insertResult) => {
        if (insertErr) {
          return res.status(500).json({
            message: "Error creating admission record",
            error: insertErr.message,
          });
        }

        const updateBedQuery = "UPDATE bed SET bedStatus = 'Occupied' WHERE bedId = ?";
        db.query(updateBedQuery, [bedId], (updateErr) => {
          if (updateErr) {
            return res.status(500).json({
              message: "Admission created, but failed to occupy the bed.",
              error: updateErr.message,
            });
          }

          res.status(201).json({
            message: "Patient admitted successfully",
            admissionId: insertResult.insertId,
          });
        });
      }
    );
  });
};

// PUT - Discharge Patient
exports.dischargePatient = (req, res) => {
  const admissionId = req.params.id;

  if (!admissionId) {
    return res.status(400).json({ message: "Admission ID is required." });
  }

  const findAdmissionQuery = `
    SELECT bedId
    FROM admission
    WHERE admissionId = ? AND admissionStatus = 'Admitted'
  `;

  db.query(findAdmissionQuery, [admissionId], (findErr, admissionRows) => {
    if (findErr) {
      return res.status(500).json({
        message: "Error finding admission record",
        error: findErr.message,
      });
    }

    if (!admissionRows.length) {
      return res.status(404).json({
        message: "Admission not found or already discharged.",
      });
    }

    const bedId = admissionRows[0].bedId;
    const dischargeQuery = `
      UPDATE admission
      SET admissionStatus = 'Discharged', dischargeDate = NOW()
      WHERE admissionId = ?
    `;

    db.query(dischargeQuery, [admissionId], (dischargeErr, dischargeResult) => {
      if (dischargeErr) {
        return res.status(500).json({
          message: "Error discharging patient",
          error: dischargeErr.message,
        });
      }

      const updateBedQuery = "UPDATE bed SET bedStatus = 'Available' WHERE bedId = ?";
      db.query(updateBedQuery, [bedId], (bedErr) => {
        if (bedErr) {
          return res.status(500).json({
            message: "Patient discharged, but failed to update bed status.",
            error: bedErr.message,
          });
        }

        res.status(200).json({
          message: "Patient discharged successfully",
          admissionId,
        });
      });
    });
  });
};

// GET - Fetch All Admissions
exports.getAllAdmissions = (req, res) => {
  const query = `
    SELECT a.admissionId, p.name AS patientName, d.doctorName,
           b.bedId, b.bedType, b.roomNo,
           a.admissionDate, a.dischargeDate, a.admissionStatus
    FROM admission a
    JOIN patient p ON a.patientId = p.patientId
    JOIN doctor d ON a.doctorId = d.doctorId
    JOIN bed b ON a.bedId = b.bedId
    ORDER BY a.admissionId DESC
  `;

  db.query(query, (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Error fetching admissions",
        error: err.message,
      });
    }

    res.status(200).json({
      message: "Admissions fetched successfully",
      admissions: result,
    });
  });
};

// GET - Fetch Current Admitted Patients
exports.getCurrentAdmissions = (req, res) => {
  const query = `
    SELECT a.admissionId, p.name AS patientName, d.doctorName,
           b.bedId, b.bedType, b.roomNo,
           a.admissionDate, a.admissionStatus
    FROM admission a
    JOIN patient p ON a.patientId = p.patientId
    JOIN doctor d ON a.doctorId = d.doctorId
    JOIN bed b ON a.bedId = b.bedId
    WHERE a.admissionStatus = 'Admitted'
    ORDER BY a.admissionId DESC
  `;

  db.query(query, (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Error fetching current admissions",
        error: err.message,
      });
    }

    res.status(200).json({
      message: "Current admissions fetched successfully",
      admissions: result,
    });
  });
};
