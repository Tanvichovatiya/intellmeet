const levels = { error: 0, warn: 1, info: 2, debug: 3 };
const current = levels[process.env.LOG_LEVEL] ?? levels.info;

const log = (level, ...args) => {
  if (levels[level] <= current) {
    const ts = new Date().toISOString();
    console[level === "debug" ? "log" : level](`[${ts}] [${level.toUpperCase()}]`, ...args);
  }
};

export default {
  error: (...args) => log("error", ...args),
  warn: (...args) => log("warn", ...args),
  info: (...args) => log("info", ...args),
  debug: (...args) => log("debug", ...args),
};
