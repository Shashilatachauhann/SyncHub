
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

// All routes require authentication
router.use(protect);

// Save a new project
router.post("/", createProject);

// Get all saved projects
router.get("/", getMyProjects);

// Get a single project
router.get("/:id", getProjectById);

// Update a saved project
router.put("/:id", updateProject);

// Delete a saved project
router.delete("/:id", deleteProject);

module.exports = router;
