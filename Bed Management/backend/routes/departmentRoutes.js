const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");

const departmentController = require("../controllers/departmentController");

// GET - Get All Departments
router.get("/all", departmentController.getAllDepartments);

// POST - Add Department
router.post("/add", verifyToken, departmentController.addDepartment);

// PUT - Update Department
router.put("/update/:id", verifyToken, departmentController.updateDepartment);

// DELETE - Delete Department
router.delete("/delete/:id", verifyToken, departmentController.deleteDepartment);

module.exports = router;
