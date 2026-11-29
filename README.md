# Jaffar Sadiq Portfolio

The portfolio is served by a Node.js/Express app. Its contact form stores submissions in MySQL.

## Requirements

- Node.js 20 or newer and npm
- MySQL with the `jaffar_portfolio` database created

## Run locally

Start MySQL, then open PowerShell in this project folder:

```powershell
npm install
npm start
```

The server listens on `http://localhost:8080`. It creates the `contact_messages` table on startup if it does not exist. The local defaults match the MySQL service in `docker-compose.yml` (`portfolio` user and `localportfolio` password).

If your MySQL account uses different credentials, set them before starting the server:

```powershell
$env:DB_HOST = "localhost"
$env:DB_PORT = "3306"
$env:DB_NAME = "jaffar_portfolio"
$env:DB_USER = "your_mysql_user"
$env:DB_PASSWORD = "your_mysql_password"
npm start
```

Alternatively, set `DATABASE_URL` to a MySQL connection URL. The server also accepts `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD` for compatibility with the previous Java configuration.

## Check contact submissions

In MySQL Workbench, connect to the same database and run:

```sql
USE jaffar_portfolio;
SELECT id, name, email, subject, message, created_at
FROM contact_messages
ORDER BY created_at DESC;
```

The health endpoint is `GET /api/health`.

## Deploy

For a Node.js host such as Render, use:

- Build command: `npm ci`
- Start command: `npm start`

Configure `DATABASE_URL` or the individual `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` environment variables for a reachable MySQL database. The hosting platform provides `PORT`.

MySQL connections require TLS 1.2 or newer and verify the server certificate.

The existing Maven and Java files are retained, but `npm start` is the active deployment entry point.
