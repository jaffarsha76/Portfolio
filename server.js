const express = require("express");
const mysql = require("mysql2/promise");
const path = require("node:path");
const { validateContactRequest } = require("./contact-validation");

const app = express();
const port = Number(process.env.PORT || 8080);
const staticDirectory = path.join(__dirname, "src", "main", "resources", "static");
const rawDatabaseUrl = process.env.DATABASE_URL
  || process.env.SPRING_DATASOURCE_URL
  || "mysql://localhost:3306/jaffar_portfolio";
const databaseUrl = new URL(rawDatabaseUrl.startsWith("jdbc:")
  ? rawDatabaseUrl.slice("jdbc:".length)
  : rawDatabaseUrl);

const pool = mysql.createPool({
  host: process.env.DB_HOST || databaseUrl.hostname,
  port: Number(process.env.DB_PORT || databaseUrl.port || 3306),
  database: process.env.DB_NAME || decodeURIComponent(databaseUrl.pathname.slice(1)) || "jaffar_portfolio",
  user: process.env.DB_USER
    || process.env.SPRING_DATASOURCE_USERNAME
    || decodeURIComponent(databaseUrl.username)
    || "portfolio",
  password: process.env.DB_PASSWORD
    || process.env.SPRING_DATASOURCE_PASSWORD
    || decodeURIComponent(databaseUrl.password)
    || "localportfolio",
  ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4"
});

app.use(express.json({ limit: "10kb" }));
app.use(express.static(staticDirectory));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", time: new Date().toISOString() });
});

app.post("/api/contact", async (request, response, next) => {
  const { fields, values } = validateContactRequest(request.body);

  if (Object.keys(fields).length > 0) {
    return response.status(400).json({
      error: "Please check the submitted information.",
      fields
    });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO contact_messages (name, email, subject, message, created_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP(6))`,
      [values.name, values.email, values.subject, values.message]
    );

    return response.status(201).json({
      id: result.insertId,
      message: "Thanks for reaching out. Your message has been received."
    });
  } catch (error) {
    return next(error);
  }
});

app.use((error, _request, response, next) => {
  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ error: "Request body must be valid JSON." });
  }

  if (error.type === "entity.too.large") {
    return response.status(413).json({ error: "Request body is too large." });
  }

  if (response.headersSent) {
    return next(error);
  }

  console.error("Request failed:", error);
  return response.status(500).json({ error: "The request could not be completed." });
});

async function start() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(254) NOT NULL,
      subject VARCHAR(120) NOT NULL,
      message VARCHAR(3000) NOT NULL,
      created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  app.listen(port, "0.0.0.0", () => {
    console.log(`Portfolio server listening on port ${port}`);
  });
}

if (require.main === module) {
  start().catch(async (error) => {
    console.error("Could not start the portfolio server:", error);
    await pool.end();
    process.exitCode = 1;
  });
}
