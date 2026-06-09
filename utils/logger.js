const fs   = require("fs");
const path = require("path");

// ── Log directory ─────────────────────────────────────────────
const LOG_DIR = path.join(__dirname, "../logs");
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

// ── Helpers ───────────────────────────────────────────────────
function timestamp() {
  return new Date().toISOString();
}

function pad(n) {
  return String(n).padStart(3, " ");
}

// ── Write to file ─────────────────────────────────────────────
function writeToFile(filename, line) {
  const file = path.join(LOG_DIR, filename);
  fs.appendFileSync(file, line + "\n", "utf8");
}

// ── Core log functions ────────────────────────────────────────
const logger = {
  info(message) {
    const line = `[${timestamp()}] [INFO]  ${message}`;
    console.log(line);
    writeToFile("app.log", line);
  },

  warn(message) {
    const line = `[${timestamp()}] [WARN]  ${message}`;
    console.warn(line);
    writeToFile("app.log", line);
  },

  error(message, err) {
    const detail = err instanceof Error ? ` | ${err.message}` : (err ? ` | ${err}` : "");
    const line   = `[${timestamp()}] [ERROR] ${message}${detail}`;
    console.error(line);
    writeToFile("error.log", line);
    writeToFile("app.log",   line);
  },

  db(message) {
    const line = `[${timestamp()}] [DB]    ${message}`;
    console.log(line);
    writeToFile("app.log", line);
  },

  server(message) {
    const line = `[${timestamp()}] [SERVER] ${message}`;
    console.log(line);
    writeToFile("app.log", line);
  },

  // ── HTTP request/response middleware ─────────────────────────
  requestMiddleware(prefix) {
    return function (req, res, next) {
      const start  = Date.now();
      const { method, originalUrl } = req;

      res.on("finish", () => {
        const ms     = Date.now() - start;
        const status = res.statusCode;
        const line   = `[${timestamp()}] [${prefix}] ${method} ${pad(status)} ${originalUrl} — ${ms}ms`;

        if (status >= 500)       { console.error(line); writeToFile("error.log", line); }
        else if (status >= 400)  { console.warn(line);  }
        else                     { console.log(line);   }

        writeToFile("access.log", line);
        writeToFile("app.log",    line);
      });

      next();
    };
  },
};

module.exports = logger;
