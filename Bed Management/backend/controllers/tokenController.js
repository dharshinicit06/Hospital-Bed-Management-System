const db = require("../config/db");

const normalizePriority = (priority) => {
  const value = String(priority || "").trim().toLowerCase();
  if (value === "emergency") return "Emergency";
  if (value === "urgent") return "Urgent";
  return "Normal";
};

// GET - Display Queue
exports.displayQueue = (req, res) => {
  const query = `
    SELECT t.tokenId, t.tokenNumber, p.name AS patientName, t.priority, t.queueStatus AS status,
           DATE_FORMAT(t.generatedTime, '%Y-%m-%d %H:%i') AS createdAt,
           TIMESTAMPDIFF(MINUTE, t.generatedTime, NOW()) AS waitingMinutes
    FROM token t
    LEFT JOIN patient p ON t.patientId = p.patientId
    ORDER BY
      CASE
        WHEN LOWER(t.priority) = 'emergency' THEN 1
        WHEN LOWER(t.priority) = 'urgent' THEN 2
        ELSE 3
      END,
      t.tokenId ASC
  `;

  db.query(query, (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Error fetching queue",
        error: err.message,
      });
    }

    res.status(200).json({
      message: "Queue fetched successfully",
      queue: result,
    });
  });
};

// POST - Generate Token
exports.generateToken = (req, res) => {
  const { patientId, priority } = req.body;
  
  // Validate patientId exists and is a valid number
  const parsedPatientId = parseInt(patientId, 10);
  if (!patientId || isNaN(parsedPatientId) || parsedPatientId <= 0) {
    return res.status(400).json({ message: "Valid patient ID is required to generate a token." });
  }

  const normalizedPriority = normalizePriority(priority);
  
  // First check if patient exists
  const checkQuery = "SELECT patientId, name FROM patient WHERE patientId = ?";
  db.query(checkQuery, [parsedPatientId], (err, checkResult) => {
    if (err) {
      return res.status(500).json({
        message: "Database error checking patient",
        error: err.message,
      });
    }
    
    if (checkResult.length === 0) {
      return res.status(404).json({
        message: "Patient not found. Please register the patient first.",
      });
    }

    // Generate a sequential token number because tokenNumber is required by the schema.
    const tokenNumberQuery = "SELECT IFNULL(MAX(tokenNumber), 0) + 1 AS nextTokenNumber FROM token";

    db.query(tokenNumberQuery, (err, tokenRows) => {
      if (err) {
        return res.status(500).json({
          message: "Error generating token number",
          error: err.message,
        });
      }

      const nextTokenNumber = tokenRows[0]?.nextTokenNumber || 1;
      const query = `
        INSERT INTO token (patientId, tokenNumber, priority, queueStatus, generatedTime)
        VALUES (?, ?, ?, 'Waiting', NOW())
      `;

      db.query(query, [parsedPatientId, nextTokenNumber, normalizedPriority], (err, result) => {
        if (err) {
          return res.status(500).json({
            message: "Error generating token",
            error: err.message,
          });
        }

        res.status(201).json({
          message: "Token generated successfully",
          tokenId: result.insertId,
          tokenNumber: nextTokenNumber,
        });
      });
    });
  });
};

// PUT - Call Next Patient
exports.callNextPatient = (req, res) => {
  // First check if there are any waiting patients
  const checkQuery = "SELECT COUNT(*) as waitingCount FROM token WHERE queueStatus = 'Waiting'";
  
  db.query(checkQuery, (err, checkResult) => {
    if (err) {
      return res.status(500).json({
        message: "Error checking queue status",
        error: err.message,
      });
    }

    if (checkResult[0].waitingCount === 0) {
      return res.status(400).json({
        success: false,
        message: "No waiting patients in queue.",
      });
    }

    // Get the next patient to call
    const getNextQuery = `
      SELECT tokenId, tokenNumber, patientId
      FROM token
      WHERE queueStatus = 'Waiting'
      ORDER BY
        CASE
          WHEN LOWER(priority) = 'emergency' THEN 1
          WHEN LOWER(priority) = 'urgent' THEN 2
          ELSE 3
        END,
        tokenId ASC
      LIMIT 1
    `;

    db.query(getNextQuery, (err, nextPatient) => {
      if (err) {
        return res.status(500).json({
          message: "Error fetching next patient",
          error: err.message,
        });
      }

      const tokenId = nextPatient[0].tokenId;
      const updateQuery = "UPDATE token SET queueStatus = 'InProgress' WHERE tokenId = ?";

      db.query(updateQuery, [tokenId], (err, result) => {
        if (err) {
          return res.status(500).json({
            message: "Error updating patient status",
            error: err.message,
          });
        }

        res.status(200).json({
          success: true,
          message: "Next patient called successfully",
          tokenId,
          tokenNumber: nextPatient[0].tokenNumber,
        });
      });
    });
  });
};

// PUT - Complete Token
exports.completeToken = (req, res) => {
  const tokenId = req.params.id;
  if (!tokenId) {
    return res.status(400).json({ 
      success: false,
      message: "Token ID is required." 
    });
  }

  // Check if token exists and its current status
  const checkQuery = "SELECT tokenId, queueStatus FROM token WHERE tokenId = ?";
  db.query(checkQuery, [tokenId], (err, checkResult) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Error checking token status",
        error: err.message,
      });
    }

    if (checkResult.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Token not found",
      });
    }

    if (checkResult[0].queueStatus === "Done") {
      return res.status(400).json({
        success: false,
        message: "This token is already completed.",
      });
    }

    const query = "UPDATE token SET queueStatus = 'Done' WHERE tokenId = ?";

    db.query(query, [tokenId], (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Error completing token",
          error: err.message,
        });
      }

      res.status(200).json({
        success: true,
        message: "Token marked as Done successfully",
        tokenId,
      });
    });
  });
};

// GET - Queue Statistics
exports.getQueueStats = (req, res) => {
  const query = `
    SELECT 
      (SELECT COUNT(*) FROM token WHERE queueStatus = 'Waiting') AS waitingCount,
      (SELECT COUNT(*) FROM token WHERE queueStatus = 'InProgress') AS inProgressCount,
      (SELECT COUNT(*) FROM token WHERE queueStatus = 'Done') AS completedCount,
      (SELECT COUNT(*) FROM token WHERE LOWER(priority) = 'emergency' AND queueStatus != 'Done') AS emergencyCount,
      (SELECT tokenId FROM token WHERE queueStatus = 'InProgress' LIMIT 1) AS currentTokenId
  `;

  db.query(query, (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Error fetching queue statistics",
        error: err.message,
      });
    }

    if (!result || result.length === 0) {
      return res.status(200).json({
        success: true,
        stats: {
          waitingCount: 0,
          inProgressCount: 0,
          completedCount: 0,
          emergencyCount: 0,
          currentTokenId: null,
        },
      });
    }

    res.status(200).json({
      success: true,
      stats: result[0],
    });
  });
};

// GET - Current Patient (being served)
exports.getCurrentPatient = (req, res) => {
  const query = `
    SELECT t.tokenId, t.tokenNumber, p.name AS patientName, t.priority, t.queueStatus AS status,
           DATE_FORMAT(t.generatedTime, '%Y-%m-%d %H:%i') AS createdAt,
           TIMESTAMPDIFF(MINUTE, t.generatedTime, NOW()) AS waitingMinutes,
           p.age, p.gender, p.phoneNumber, p.symptoms
    FROM token t
    LEFT JOIN patient p ON t.patientId = p.patientId
    WHERE t.queueStatus = 'InProgress'
    LIMIT 1
  `;

  db.query(query, (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Error fetching current patient",
        error: err.message,
      });
    }

    if (result.length === 0) {
      return res.status(200).json({
        success: true,
        currentPatient: null,
        message: "No patient currently being served",
      });
    }

    res.status(200).json({
      success: true,
      currentPatient: result[0],
    });
  });
};
