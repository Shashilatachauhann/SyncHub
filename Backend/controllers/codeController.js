const { COMPILER_MAP, LIMITS } = require("../config/languages");

const runCode = async (req, res) => {
  try {
    const { code, language, input = "" } = req.body || {};

    if (typeof code !== "string" || !code.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide code to execute.",
      });
    }

    if (code.length > LIMITS.code) {
      return res.status(400).json({
        success: false,
        message: "Code size must not exceed 200 KB.",
      });
    }

    if (typeof input !== "string" || input.length > LIMITS.stdin) {
      return res.status(400).json({
        success: false,
        message: "Invalid input or input is too large (max 100 KB).",
      });
    }

    const compiler = Object.hasOwn(COMPILER_MAP, language)
      ? COMPILER_MAP[language]
      : null;

    if (!compiler) {
      return res.status(400).json({
        success: false,
        message: "Unsupported programming language.",
      });
    }

    const apiKey = process.env.ONLINECOMPILER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "Code execution API key is not configured.",
      });
    }

    const response = await fetch(
      "https://api.onlinecompiler.io/api/run-code-sync/",
      {
        method: "POST",
        headers: {
          Authorization: apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ compiler, code, input, time_limit: 10 }),
        signal: AbortSignal.timeout(35000),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message:
          result.error || result.message || "Code execution service failed.",
      });
    }

    return res.status(200).json({
      success: true,
      output: result.output || "",
      error: result.error || "",
      status: result.status,
      exitCode: result.exit_code,
      executionTime: result.time,
      memory: result.memory,
      truncated: result.truncated,
    });
  } catch (error) {
    console.error("Code execution error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.name === "TimeoutError"
          ? "Code execution request timed out."
          : "Unable to execute code. Please try again.",
    });
  }
};

module.exports = { runCode };
