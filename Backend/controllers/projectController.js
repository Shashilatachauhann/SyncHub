// "Project" is the internal name; the app calls these "Snippets".
const Project = require("../models/Project");
const {
  LIMITS,
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
} = require("../config/languages");

const bad = (res, message) =>
  res.status(400).json({ success: false, message });

const createProject = async (req, res) => {
  try {
    const { name, language = DEFAULT_LANGUAGE, code = "" } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
      return bad(res, "Snippet name is required");
    }
    if (name.trim().length > LIMITS.snippetName) {
      return bad(res, `Snippet name must be ${LIMITS.snippetName} characters or less`);
    }
    if (!isSupportedLanguage(language)) {
      return bad(res, "Unsupported programming language");
    }
    if (typeof code !== "string" || code.length > LIMITS.code) {
      return bad(res, "Invalid snippet code or code is too large");
    }

    const project = await Project.create({
      name: name.trim(),
      owner: req.user._id,
      language,
      code,
    });

    return res.status(201).json({
      success: true,
      message: "Snippet saved successfully",
      project,
    });
  } catch (error) {
    console.error("Create snippet error:", error);
    return res.status(500).json({ success: false, message: "Failed to save snippet" });
  }
};


const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user._id })
      .select("-code")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Get snippets error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch snippets" });
  }
};


const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ success: false, message: "Snippet not found" });
    }

    return res.status(200).json({ success: true, project });
  } catch (error) {

    if (error.name === "CastError") {
      return res.status(404).json({ success: false, message: "Snippet not found" });
    }
    console.error("Get snippet error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch snippet" });
  }
};

const updateProject = async (req, res) => {
  try {
    const { name, language, code } = req.body || {};

    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ success: false, message: "Snippet not found" });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return bad(res, "Snippet name cannot be empty");
      }
      if (name.trim().length > LIMITS.snippetName) {
        return bad(res, `Snippet name must be ${LIMITS.snippetName} characters or less`);
      }
      project.name = name.trim();
    }

    if (language !== undefined) {
      if (!isSupportedLanguage(language)) {
        return bad(res, "Unsupported programming language");
      }
      project.language = language;
    }

    if (code !== undefined) {
      if (typeof code !== "string" || code.length > LIMITS.code) {
        return bad(res, "Invalid snippet code or code is too large");
      }
      project.code = code;
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Snippet updated successfully",
      project,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ success: false, message: "Snippet not found" });
    }
    console.error("Update snippet error:", error);
    return res.status(500).json({ success: false, message: "Failed to update snippet" });
  }
};

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ success: false, message: "Snippet not found" });
    }

    return res.status(200).json({ success: true, message: "Snippet deleted successfully" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ success: false, message: "Snippet not found" });
    }
    console.error("Delete snippet error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete snippet" });
  }
};

module.exports = {
  createProject,
  getMyProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
