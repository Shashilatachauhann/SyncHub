//OnlineCompiler Editor Used
const COMPILER_MAP = {
  javascript: "nodejs-24",
  python: "python-3.14",
  java: "openjdk-25",
  cpp: "g++-15",
};

const LANGUAGES = Object.keys(COMPILER_MAP);

const DEFAULT_LANGUAGE = "javascript";

const isSupportedLanguage = (language) =>
  typeof language === "string" && LANGUAGES.includes(language);


const LIMITS = {
  code: 200000, 
  stdin: 100000, 
  snippetName: 100,
  roomName: 60,
  chatMessage: 2000,
};

module.exports = {
  COMPILER_MAP,
  LANGUAGES,
  DEFAULT_LANGUAGE,
  LIMITS,
  isSupportedLanguage,
};
